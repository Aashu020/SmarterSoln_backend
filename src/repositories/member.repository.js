import { pool, query } from "../config/db.js";

export const memberRepository = {
  async findAllWithCounts() {
    const { rows } = await query(
      `SELECT
         u.id,
         u.name,
         u.email,
         u.role,
         COUNT(t.id)::int AS "totalTasks",
         COUNT(t.id) FILTER (
           WHERE t.status <> 'completed'
         )::int AS "openTasks",
         COUNT(t.id) FILTER (
           WHERE t.status = 'completed'
         )::int AS "completedTasks"
       FROM users u
       LEFT JOIN tasks t ON t.assignee_id = u.id
       GROUP BY u.id, u.name, u.email, u.role
       ORDER BY u.name ASC`
    );

    return rows;
  },

  async findById(id) {
    const { rows } = await query(
      `SELECT id, name, email, role
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [id]
    );

    return rows[0] || null;
  },

  async update(id, { name, email }) {
    const { rows } = await query(
      `UPDATE users
       SET name = $1,
           email = $2,
           updated_at = NOW()
       WHERE id = $3
       RETURNING id, name, email, role`,
      [name, email, id]
    );

    return rows[0] || null;
  },

  async delete(id) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      const userResult = await client.query(
        `SELECT id, role
         FROM users
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      const user = userResult.rows[0];

      if (!user) {
        throw Object.assign(new Error("Member not found"), {
          statusCode: 404,
        });
      }

      if (user.role === "admin") {
        const adminResult = await client.query(
          `SELECT COUNT(*)::int AS count
           FROM users
           WHERE role = 'admin'`
        );

        if (adminResult.rows[0].count <= 1) {
          throw Object.assign(
            new Error("You cannot delete the last admin account."),
            { statusCode: 400 }
          );
        }
      }

      const createdTasks = await client.query(
        `SELECT COUNT(*)::int AS count
         FROM tasks
         WHERE user_id = $1`,
        [id]
      );

      if (createdTasks.rows[0].count > 0) {
        throw Object.assign(
          new Error(
            "This member has created tasks. Reassign or remove those tasks before deleting this account."
          ),
          { statusCode: 409 }
        );
      }

      // Keep existing tasks, but remove this member as their assignee.
      await client.query(
        `UPDATE tasks
         SET assignee_id = NULL
         WHERE assignee_id = $1`,
        [id]
      );

      await client.query(
        `DELETE FROM users
         WHERE id = $1`,
        [id]
      );

      await client.query("COMMIT");

      return user;
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
};
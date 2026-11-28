
import { query } from "../config/db.js";

const SELECT = `
  SELECT
    t.id,
    t.title,
    t.description,
    t.status,
    t.priority,
    t.due_date AS "dueDate",
    t.assignee_id AS "assigneeId",
    a.name AS "assigneeName",
    a.email AS "assigneeEmail",
    t.user_id AS "createdBy",
    c.name AS "createdByName",
    t.created_at AS "createdAt",
    t.updated_at AS "updatedAt",
    COALESCE(
      t.due_date < CURRENT_DATE AND t.status <> 'completed',
      false
    ) AS "isOverdue"
  FROM tasks t
  LEFT JOIN users a ON a.id = t.assignee_id
  LEFT JOIN users c ON c.id = t.user_id
`;

const SORT_SQL = {
  created_at: "t.created_at",
  title: "LOWER(t.title)",
  status: `CASE t.status
    WHEN 'todo' THEN 1
    WHEN 'in_progress' THEN 2
    ELSE 3
  END`,
  priority: `CASE t.priority
    WHEN 'low' THEN 1
    WHEN 'medium' THEN 2
    ELSE 3
  END`,
  due_date: "t.due_date",
};

const OVERDUE_SQL =
  "t.due_date < CURRENT_DATE AND t.status <> 'completed'";

// Members can only access tasks assigned to themselves.
// Admins can access all tasks.
const addVisibilityFilter = (where, params, userId, role) => {
  if (role !== "admin") {
    params.push(userId);
    where.push(`t.assignee_id = $${params.length}`);
  }
};

export const taskRepository = {
  async findAll(userId, filters, role) {
    const {
      page = 1,
      limit = 8,
      search,
      status,
      priority,
      overdue,
      assigneeId,
      sortBy = "created_at",
      order = "desc",
    } = filters;

    const params = [];
    const where = [];

    const push = (value) => {
      params.push(value);
      return `$${params.length}`;
    };

    // Role-based visibility
    addVisibilityFilter(where, params, userId, role);

    if (search) {
      const p = push(`%${search}%`);
      where.push(
        `(t.title ILIKE ${p} OR t.description ILIKE ${p})`
      );
    }

    if (status) where.push(`t.status = ${push(status)}`);
    if (priority) where.push(`t.priority = ${push(priority)}`);
    if (overdue) where.push(OVERDUE_SQL);

    if (assigneeId === "unassigned") {
      where.push("t.assignee_id IS NULL");
    } else if (assigneeId) {
      where.push(`t.assignee_id = ${push(assigneeId)}`);
    }

    const whereSql = where.length
      ? `WHERE ${where.join(" AND ")}`
      : "";

    const dir = order === "asc" ? "ASC" : "DESC";
    const sortColumn = SORT_SQL[sortBy] || SORT_SQL.created_at;
    const nulls = sortBy === "due_date" ? " NULLS LAST" : "";

    const orderSql =
      `ORDER BY ${sortColumn} ${dir}${nulls}, t.created_at DESC`;

    const countRes = await query(
      `SELECT COUNT(*) FROM tasks t ${whereSql}`,
      params
    );

    const total = Number(countRes.rows[0].count);
    const offset = (page - 1) * limit;

    const dataParams = [...params];
    dataParams.push(limit);
    const limitParam = `$${dataParams.length}`;

    dataParams.push(offset);
    const offsetParam = `$${dataParams.length}`;

    const dataRes = await query(
      `${SELECT}
       ${whereSql}
       ${orderSql}
       LIMIT ${limitParam}
       OFFSET ${offsetParam}`,
      dataParams
    );

    return { rows: dataRes.rows, total };
  },

  async findById(id, userId, role) {
    const params = [id];
    const where = ["t.id = $1"];

    addVisibilityFilter(where, params, userId, role);

    const { rows } = await query(
      `${SELECT} WHERE ${where.join(" AND ")}`,
      params
    );

    return rows[0] || null;
  },

  async create(
    { title, description, status, priority, dueDate, assigneeId },
    userId,
    role
  ) {
    // Members create tasks assigned to themselves.
    // Admins can choose any assignee or leave the task unassigned.
    const finalAssigneeId =
      role === "admin" ? assigneeId || null : userId;

    const { rows } = await query(
      `INSERT INTO tasks
        (title, description, status, priority, due_date, assignee_id, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [
        title,
        description,
        status,
        priority,
        dueDate,
        finalAssigneeId,
        userId,
      ]
    );

    return this.findById(rows[0].id, userId, role);
  },

  async update(id, fields, userId, role) {
    const columns = {
      title: "title",
      description: "description",
      status: "status",
      priority: "priority",
      dueDate: "due_date",
      assigneeId: "assignee_id",
    };

    const sets = [];
    const params = [];

    for (const [key, column] of Object.entries(columns)) {
      if (key in fields) {
        params.push(fields[key]);
        sets.push(`${column} = $${params.length}`);
      }
    }

    if (sets.length === 0) {
      return this.findById(id, userId, role);
    }

    sets.push("updated_at = NOW()");
    params.push(id);

    let where = `id = $${params.length}`;

    if (role !== "admin") {
      params.push(userId);
      where += ` AND assignee_id = $${params.length}`;
    }

    const { rowCount } = await query(
      `UPDATE tasks
       SET ${sets.join(", ")}
       WHERE ${where}`,
      params
    );

    return rowCount
      ? this.findById(id, userId, role)
      : null;
  },

  async remove(id, userId, role) {
    const params = [id];
    let where = "id = $1";

    if (role !== "admin") {
      params.push(userId);
      where += " AND assignee_id = $2";
    }

    const { rowCount } = await query(
      `DELETE FROM tasks WHERE ${where}`,
      params
    );

    return rowCount > 0;
  },

  // Dashboard: task counts grouped by status.
  async statusCounts(userId, role) {
    const params = [];
    const where = [];

    addVisibilityFilter(where, params, userId, role);

    const whereSql = where.length
      ? `WHERE ${where.join(" AND ")}`
      : "";

    const { rows } = await query(
      `SELECT t.status, COUNT(*) AS count
       FROM tasks t
       ${whereSql}
       GROUP BY t.status`,
      params
    );

    return rows.map((row) => ({
      status: row.status,
      count: Number(row.count),
    }));
  },

  // Dashboard: overdue task count and latest overdue tasks.
  async overdue(userId, role, limit = 10) {
    const countParams = [];
    const countWhere = [OVERDUE_SQL];

    addVisibilityFilter(
      countWhere,
      countParams,
      userId,
      role
    );

    const dataParams = [];
    const dataWhere = [OVERDUE_SQL];

    addVisibilityFilter(
      dataWhere,
      dataParams,
      userId,
      role
    );

    dataParams.push(limit);

    const [countResult, dataResult] = await Promise.all([
      query(
        `SELECT COUNT(*) AS total
         FROM tasks t
         WHERE ${countWhere.join(" AND ")}`,
        countParams
      ),
      query(
        `${SELECT}
         WHERE ${dataWhere.join(" AND ")}
         ORDER BY t.due_date ASC
         LIMIT $${dataParams.length}`,
        dataParams
      ),
    ]);

    return {
      total: Number(countResult.rows[0].total),
      rows: dataResult.rows,
    };
  },
};

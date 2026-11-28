
import { taskRepository } from "../repositories/task.repository.js";
import { query } from "../config/db.js";
import { AppError } from "../utils/AppError.js";

const validateAssignee = async (assigneeId) => {
  if (!assigneeId) return;

  const { rows } = await query(
    "SELECT id FROM users WHERE id = $1 LIMIT 1",
    [assigneeId]
  );

  if (rows.length === 0) {
    throw new AppError("Selected team member does not exist", 400);
  }
};

export const taskService = {
  async list(userId, q, role) {
    const { rows, total } = await taskRepository.findAll(
      userId,
      q,
      role
    );

    return {
      data: rows,
      pagination: {
        page: q.page,
        limit: q.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / q.limit)),
      },
    };
  },

  async get(id, userId, role) {
    const task = await taskRepository.findById(
      id,
      userId,
      role
    );

    if (!task) {
      throw new AppError("Task not found", 404);
    }

    return task;
  },

  async create(input, userId, role) {
    // Only admins can choose another assignee.
    if (role === "admin") {
      await validateAssignee(input.assigneeId);
    }

    // Repository automatically assigns member-created tasks
    // to the logged-in member.
    return taskRepository.create(input, userId, role);
  },

  
async update(id, input, userId, role) {
  let fields = { ...input };

  if (role === "admin") {
    if ("assigneeId" in fields) {
      await validateAssignee(fields.assigneeId);
    }
  } else {
    // Members can update only the task status.
    const allowedStatuses = ["in_progress", "completed"];

    if (!fields.status || !allowedStatuses.includes(fields.status)) {
      throw new AppError(
        "Members can only change task status to In Progress or Completed",
        403
      );
    }

    fields = {
      status: fields.status,
    };
  }

  const task = await taskRepository.update(id, fields, userId, role);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  return task;
},


  async remove(id, userId, role) {
    const deleted = await taskRepository.remove(
      id,
      userId,
      role
    );

    if (!deleted) {
      throw new AppError("Task not found", 404);
    }
  },
};

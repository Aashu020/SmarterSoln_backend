
import { Router } from "express";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  createTaskSchema,
  updateTaskSchema,
  idParamSchema,
  listTasksQuerySchema,
} from "../validators/task.validator.js";

import * as c from "../controllers/task.controller.js";

const router = Router();

// All task routes require authentication.
router.use(authenticate);

// List shared tasks with search, filters, sorting and pagination.
router.get(
  "/",
  validate(listTasksQuerySchema, "query"),
  c.listTasks
);

// Create a task and optionally assign it to a team member.
router.post(
  "/",
  validate(createTaskSchema),
  c.createTask
);

// Get a single shared task.
router.get(
  "/:id",
  validate(idParamSchema, "params"),
  c.getTask
);

// Update task details or change its assignee.
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(updateTaskSchema),
  c.updateTask
);

// Delete a shared task.
router.delete(
  "/:id",
  validate(idParamSchema, "params"),
  c.deleteTask
);

export default router;

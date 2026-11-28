
import { taskService } from "../services/task.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listTasks = asyncHandler(async (req, res) => {
  const result = await taskService.list(
    req.user.id,
    req.valid.query,
    req.user.role
  );

  res.status(200).json(result);
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await taskService.get(
    req.valid.params.id,
    req.user.id,
    req.user.role
  );

  res.status(200).json({ data: task });
});

export const createTask = asyncHandler(async (req, res) => {
  const task = await taskService.create(
    req.valid.body,
    req.user.id,
    req.user.role
  );

  res.status(201).json({ data: task });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await taskService.update(
    req.valid.params.id,
    req.valid.body,
    req.user.id,
    req.user.role
  );

  res.status(200).json({ data: task });
});

export const deleteTask = asyncHandler(async (req, res) => {
  await taskService.remove(
    req.valid.params.id,
    req.user.id,
    req.user.role
  );

  res.status(204).send();
});

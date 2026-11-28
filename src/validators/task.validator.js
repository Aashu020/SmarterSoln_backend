import { z } from 'zod';

export const STATUSES = ['todo', 'in_progress', 'completed'];
export const PRIORITIES = ['low', 'medium', 'high'];
export const SORT_FIELDS = ['created_at', 'due_date', 'priority', 'title', 'status'];

const dateString = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Due date is not a valid date');

const base = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200, 'Title must be 200 characters or fewer'),
  description: z.string().trim().max(2000, 'Description must be 2000 characters or fewer'),
  status: z.enum(STATUSES, { errorMap: () => ({ message: `Status must be one of: ${STATUSES.join(', ')}` }) }),
  priority: z.enum(PRIORITIES, { errorMap: () => ({ message: `Priority must be one of: ${PRIORITIES.join(', ')}` }) }),
  dueDate: dateString.nullable(),
  assigneeId: z.string().uuid('Assignee id must be a valid UUID').nullable(),
});

export const createTaskSchema = base.extend({
  description: base.shape.description.default(''),
  status: base.shape.status.default('todo'),
  priority: base.shape.priority.default('medium'),
  dueDate: base.shape.dueDate.optional().default(null),
  assigneeId: base.shape.assigneeId.optional().default(null),
});

export const updateTaskSchema = base
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });

export const assignTaskSchema = z.object({ assigneeId: base.shape.assigneeId });

export const idParamSchema = z.object({ id: z.string().uuid('Id must be a valid UUID') });

export const listTasksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(STATUSES).optional(),
  priority: z.enum(PRIORITIES).optional(),
  assigneeId: z.union([z.literal('unassigned'), z.string().uuid()]).optional(),
  overdue: z.enum(['true', 'false']).optional().transform((v) => v === 'true'),
  sortBy: z.enum(SORT_FIELDS).default('created_at'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

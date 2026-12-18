import Task, { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { parseTaskInput } from '../utils/taskInput.js';
import { isValidObjectId } from '../utils/objectId.js';

const SORTABLE_FIELDS = ['createdAt', 'updatedAt', 'dueDate'];
const SORT_ORDERS = ['asc', 'desc'];
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Shape returned to clients.
function toTaskResponse(task) {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate,
    userId: task.userId.toString(),
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Throw before hitting the database if the id is not a valid ObjectId.
function assertValidId(id) {
  if (!isValidObjectId(id)) {
    throw new AppError('Invalid task id', 400);
  }
}

/**
 * POST /api/tasks
 */
export const createTask = asyncHandler(async (req, res) => {
  const { errors, fields } = parseTaskInput(req.body);
  if (errors.length) {
    throw new AppError(errors.join('; '), 400);
  }

  // Ownership always comes from the authenticated token, never the body.
  const task = await Task.create({ ...fields, userId: req.user._id });

  res.status(201).json({ status: 'success', task: toTaskResponse(task) });
});

/**
 * GET /api/tasks
 * Search, filter, sort and paginate — always scoped to the authenticated user.
 */
export const getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority } = req.query;
  const sortBy = req.query.sortBy || 'createdAt';
  const order = req.query.order || 'desc';

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    throw new AppError(`Status must be one of: ${TASK_STATUSES.join(', ')}`, 400);
  }
  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    throw new AppError(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`, 400);
  }
  if (!SORTABLE_FIELDS.includes(sortBy)) {
    throw new AppError(`sortBy must be one of: ${SORTABLE_FIELDS.join(', ')}`, 400);
  }
  if (!SORT_ORDERS.includes(order)) {
    throw new AppError(`order must be one of: ${SORT_ORDERS.join(', ')}`, 400);
  }

  const filter = { userId: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (typeof search === 'string' && search.trim() !== '') {
    const rx = new RegExp(escapeRegExp(search.trim()), 'i');
    filter.$or = [{ title: rx }, { description: rx }];
  }

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(
    Math.max(parseInt(req.query.limit, 10) || DEFAULT_LIMIT, 1),
    MAX_LIMIT
  );
  const skip = (page - 1) * limit;
  const sort = { [sortBy]: order === 'asc' ? 1 : -1 };

  const [tasks, total] = await Promise.all([
    Task.find(filter).sort(sort).skip(skip).limit(limit),
    Task.countDocuments(filter),
  ]);

  const pages = Math.ceil(total / limit) || 1;

  res.status(200).json({
    status: 'success',
    count: tasks.length,
    total,
    pagination: {
      page,
      limit,
      pages,
      hasNextPage: page < pages,
      hasPrevPage: page > 1,
    },
    tasks: tasks.map(toTaskResponse),
  });
});

/**
 * GET /api/tasks/:id
 */
export const getTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidId(id);

  // Ownership filter: both _id and userId must match.
  const task = await Task.findOne({ _id: id, userId: req.user._id });
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({ status: 'success', task: toTaskResponse(task) });
});

/**
 * PUT /api/tasks/:id
 */
export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidId(id);

  const { errors, fields } = parseTaskInput(req.body, { partial: true });
  if (errors.length) {
    throw new AppError(errors.join('; '), 400);
  }

  // Only whitelisted fields are written; _id, userId, createdAt and updatedAt
  // are never read from the body. Ownership is enforced in the query.
  const task = await Task.findOneAndUpdate(
    { _id: id, userId: req.user._id },
    { $set: fields },
    { returnDocument: 'after', runValidators: true }
  );
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({ status: 'success', task: toTaskResponse(task) });
});

/**
 * DELETE /api/tasks/:id
 */
export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  assertValidId(id);

  const task = await Task.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!task) {
    throw new AppError('Task not found', 404);
  }

  res.status(200).json({
    status: 'success',
    message: 'Task deleted successfully',
    id,
  });
});

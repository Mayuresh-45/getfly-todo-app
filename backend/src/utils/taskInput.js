import { TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';

const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

/**
 * Extract and validate task fields from a request body.
 *
 * Only whitelisted fields are ever returned, so clients cannot mass-assign
 * protected fields such as _id, userId, createdAt or updatedAt.
 *
 * @param {unknown} body
 * @param {{ partial?: boolean }} [options] partial=true allows omitting fields (updates)
 * @returns {{ errors: string[], fields: object }}
 */
export function parseTaskInput(body, { partial = false } = {}) {
  const source = body && typeof body === 'object' ? body : {};
  const errors = [];
  const fields = {};

  if (has(source, 'title')) {
    if (typeof source.title !== 'string' || source.title.trim() === '') {
      errors.push('Title is required');
    } else {
      fields.title = source.title.trim();
    }
  } else if (!partial) {
    errors.push('Title is required');
  }

  if (has(source, 'description')) {
    if (source.description === null) {
      fields.description = '';
    } else if (typeof source.description !== 'string') {
      errors.push('Description must be a string');
    } else {
      fields.description = source.description.trim();
    }
  }

  if (has(source, 'priority')) {
    if (!TASK_PRIORITIES.includes(source.priority)) {
      errors.push(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`);
    } else {
      fields.priority = source.priority;
    }
  }

  if (has(source, 'status')) {
    if (!TASK_STATUSES.includes(source.status)) {
      errors.push(`Status must be one of: ${TASK_STATUSES.join(', ')}`);
    } else {
      fields.status = source.status;
    }
  }

  if (has(source, 'dueDate')) {
    if (source.dueDate === null || source.dueDate === '') {
      fields.dueDate = null;
    } else {
      const parsed = new Date(source.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        errors.push('dueDate must be a valid date');
      } else {
        fields.dueDate = parsed;
      }
    }
  }

  return { errors, fields };
}

export default parseTaskInput;

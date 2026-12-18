import User from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD_LENGTH = 8;
const NAME_MAX_LENGTH = 80;

// Shape returned to clients. Never includes the password/hash.
function toSafeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

function readString(value) {
  return typeof value === 'string' ? value : '';
}

/**
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const name = readString(req.body?.name).trim();
  const email = readString(req.body?.email).trim().toLowerCase();
  const password = readString(req.body?.password);

  if (!name || !email || !password) {
    throw new AppError('Name, email and password are required', 400);
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new AppError('Please provide a valid email address', 400);
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      400
    );
  }

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError('An account with that email already exists', 409);
  }

  // The model hashes the password in a pre-save hook.
  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);

  res.status(201).json({ status: 'success', token, user: toSafeUser(user) });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const email = readString(req.body?.email).trim().toLowerCase();
  const password = readString(req.body?.password);

  if (!email || !password) {
    throw new AppError('Email and password are required', 400);
  }

  // Explicitly select the hash (excluded by default).
  const user = await User.findOne({ email }).select('+password');

  // Same generic response whether the email is unknown or the password is
  // wrong, so we never reveal which accounts exist.
  const invalidCredentials = new AppError('Invalid email or password', 401);
  if (!user || !(await user.comparePassword(password))) {
    throw invalidCredentials;
  }

  const token = generateToken(user._id);

  res.status(200).json({ status: 'success', token, user: toSafeUser(user) });
});

/**
 * GET /api/auth/me (protected)
 */
export const getMe = asyncHandler(async (req, res) => {
  const { _id, name, email } = req.user;

  res.status(200).json({
    status: 'success',
    user: { id: _id.toString(), name, email },
  });
});

/**
 * PUT /api/auth/me (protected)
 * Update the authenticated user's own basic profile (name only).
 * The target is always the caller (req.user); no id is read from the body,
 * so a user can never edit another account.
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const name = readString(req.body?.name).trim();

  if (!name) {
    throw new AppError('Name is required', 400);
  }
  if (name.length > NAME_MAX_LENGTH) {
    throw new AppError(`Name cannot exceed ${NAME_MAX_LENGTH} characters`, 400);
  }

  // req.user is a hydrated document from `protect` (password excluded).
  // Only the whitelisted `name` field is ever written.
  req.user.name = name;
  const user = await req.user.save();

  res.status(200).json({ status: 'success', user: toSafeUser(user) });
});

/**
 * PUT /api/auth/password (protected)
 * Change the authenticated user's own password. Verifies the current password
 * with bcrypt, then lets the model's pre-save hook hash the new one with the
 * project's existing configuration. Never returns or logs password material.
 */
export const changePassword = asyncHandler(async (req, res) => {
  const currentPassword = readString(req.body?.currentPassword);
  const newPassword = readString(req.body?.newPassword);

  if (!currentPassword || !newPassword) {
    throw new AppError('Current and new password are required', 400);
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new AppError(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
      400
    );
  }

  // Re-fetch with the hash explicitly selected (excluded by default).
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new AppError('Not authorized, user no longer exists', 401);
  }

  // 400 (not 401) so the frontend does NOT treat a wrong current password as
  // an expired session and sign the user out.
  if (!(await user.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect', 400);
  }
  if (currentPassword === newPassword) {
    throw new AppError(
      'New password must be different from the current password',
      400
    );
  }

  // Assigning the plaintext triggers the pre-save hook, which stores a hash.
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    status: 'success',
    message: 'Password updated successfully',
    user: toSafeUser(user),
  });
});

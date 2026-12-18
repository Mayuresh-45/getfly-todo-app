import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Throttle credential endpoints to slow down brute-force attempts.
// Disabled under NODE_ENV=test so the automated suite is never rate-limited;
// production and development behaviour is unchanged.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (req, res) => {
    res.status(429).json({
      status: 'error',
      message: 'Too many requests, please try again later',
    });
  },
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', protect, getMe);
router.put('/me', protect, updateProfile);
router.put('/password', protect, authLimiter, changePassword);

export default router;

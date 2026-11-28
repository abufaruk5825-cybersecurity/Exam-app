import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authMiddleware } from '../../middleware/auth.middleware';
import { authRateLimiter } from '../../middleware/rate-limit.middleware';
import { validate } from '../../middleware/validate.middleware';
import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
} from './auth.schema';

const router = Router();
const ctrl = new AuthController();

// Public routes (rate-limited)
router.post('/register', authRateLimiter, validate(registerSchema), ctrl.register.bind(ctrl));
router.post('/login', authRateLimiter, validate(loginSchema), ctrl.login.bind(ctrl));
router.post('/refresh', validate(refreshTokenSchema), ctrl.refresh.bind(ctrl));
router.post('/forgot-password', authRateLimiter, validate(forgotPasswordSchema), ctrl.forgotPassword.bind(ctrl));
router.post('/reset-password', validate(resetPasswordSchema), ctrl.resetPassword.bind(ctrl));

// Protected routes
router.use(authMiddleware);
router.post('/logout', ctrl.logout.bind(ctrl));
router.get('/me', ctrl.getMe.bind(ctrl));
router.patch('/change-password', validate(changePasswordSchema), ctrl.changePassword.bind(ctrl));

export default router;


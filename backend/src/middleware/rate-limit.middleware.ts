import rateLimit from 'express-rate-limit';
import { env } from '../config/env';
import { errorResponse } from '../common/response';

export const rateLimitMiddleware = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: 500,  // Override env — 500 req/window for development
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json(errorResponse('Too many requests. Please try again later.'));
  },
});

/** Stricter limiter for auth routes — relaxed for dev/testing */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,  // 100 auth attempts per 15 minutes (plenty for real usage)
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json(errorResponse('Too many login attempts. Please wait 15 minutes.'));
  },
});


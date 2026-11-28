import { Request, Response, NextFunction } from 'express';
import { logger } from '../common/logger';

export const loggerMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const logFn = res.statusCode >= 400 ? 'warn' : 'info';

    logger[logFn](`${req.method} ${req.originalUrl} ${res.statusCode} — ${duration}ms`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
  });

  next();
};


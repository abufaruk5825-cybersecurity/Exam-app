import { Request, Response, NextFunction } from 'express';
import { AppError, errorResponse } from '../common/response';
import { logger } from '../common/logger';
import { env } from '../config/env';

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  logger.error(`${req.method} ${req.path} — ${err.message}`, {
    stack: err.stack,
    body: req.body,
  });

  if (err instanceof AppError) {
    res.status(err.statusCode).json(errorResponse(err.message));
    return;
  }

  // Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const prismaErr = err as any;
    if (prismaErr.code === 'P2002') {
      res.status(409).json(errorResponse('A record with this value already exists'));
      return;
    }
    if (prismaErr.code === 'P2025') {
      res.status(404).json(errorResponse('Record not found'));
      return;
    }
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json(errorResponse('Invalid token'));
    return;
  }
  if (err.name === 'TokenExpiredError') {
    res.status(401).json(errorResponse('Token has expired'));
    return;
  }

  // Zod validation errors
  if (err.name === 'ZodError') {
    res.status(422).json(errorResponse('Validation failed', { validation: [err.message] }));
    return;
  }

  // Generic 500
  res.status(500).json(
    errorResponse(
      env.NODE_ENV === 'production' ? 'Internal server error' : err.message
    )
  );
};


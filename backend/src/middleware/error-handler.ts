import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';
import { AppError, isAppError } from '../utils/errors';

/**
 * Global error handling middleware
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  // Log error
  logger.error('Request error', {
    method: req.method,
    path: req.path,
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });

  if (isAppError(err)) {
    res.status(err.statusCode).json({
      error: err.message,
      context: err.context,
    });
  } else if (err instanceof Error) {
    res.status(500).json({
      error: 'Internal Server Error',
      message: err.message,
    });
  } else {
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred',
    });
  }
}

/**
 * 404 handler
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: 'Not Found',
    path: req.path,
    method: req.method,
  });
}

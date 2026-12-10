import { NextFunction, Request, Response } from 'express';
import { DomainError } from '../../domain/errors/DomainError';

/**
 * Centralized Express error-handling middleware translating domain,
 * validation, and unexpected errors into consistent JSON responses.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof DomainError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
      },
    });
    return;
  }

  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
    },
  });
}

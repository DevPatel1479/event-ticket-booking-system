import { describe, it, expect, vi } from 'vitest';
import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { errorHandler } from '../../../src/presentation/middlewares/errorHandler';
import { ConflictError } from '../../../src/domain/errors/DomainError';

function createMockResponse() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
}

describe('errorHandler', () => {
  it('maps DomainError instances to their statusCode and JSON error body', () => {
    const err = new ConflictError('Event code already exists');
    const res = createMockResponse();

    errorHandler(err, {} as Request, res, vi.fn() as NextFunction);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'CONFLICT',
        message: 'Event code already exists',
      },
    });
  });

  it('maps ZodError validation failures to 400 VALIDATION_ERROR', () => {
    const schema = z.object({ tickets: z.number().int().min(1) });
    const parsed = schema.safeParse({ tickets: 0 });
    expect(parsed.success).toBe(false);
    if (parsed.success) return;

    const res = createMockResponse();
    errorHandler(parsed.error, {} as Request, res, vi.fn() as NextFunction);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'VALIDATION_ERROR',
        message: expect.any(String),
      },
    });
  });
});

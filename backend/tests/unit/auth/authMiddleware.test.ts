import { describe, it, expect, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { createAuthenticateMiddleware } from '../../../src/presentation/middlewares/authMiddleware';
import { ITokenService } from '../../../src/domain/security/ITokenService';

describe('authMiddleware', () => {
  describe('createAuthenticateMiddleware', () => {
    it('attaches decoded user to req.user and calls next() for a valid Bearer token', () => {
      const tokenService: ITokenService = {
        sign: vi.fn(),
        verify: vi.fn().mockReturnValue({
          userId: 'user-123',
          email: 'alice@example.com',
          role: 'USER',
        }),
      };
      const authenticate = createAuthenticateMiddleware(tokenService);

      const req = {
        headers: { authorization: 'Bearer valid-jwt-token' },
      } as unknown as Request;
      const res = {} as Response;
      const next = vi.fn() as unknown as NextFunction;

      authenticate(req, res, next);

      expect(tokenService.verify).toHaveBeenCalledWith('valid-jwt-token');
      expect(req.user).toEqual({
        userId: 'user-123',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(next).toHaveBeenCalledWith();
    });
  });
});

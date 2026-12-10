import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../domain/errors/DomainError';
import { AuthTokenPayload, ITokenService } from '../../domain/security/ITokenService';

declare global {
  namespace Express {
    interface Request {
      user?: AuthTokenPayload;
    }
  }
}

/**
 * Factory creating JWT authentication middleware using an injected ITokenService.
 */
export function createAuthenticateMiddleware(tokenService: ITokenService) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      next(new UnauthorizedError('Missing or invalid authorization header'));
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      next(new UnauthorizedError('Missing or invalid authorization header'));
      return;
    }

    req.user = undefined;
    try {
      req.user = tokenService.verify(token);
      next();
    } catch (error) {
      next(error);
    }
  };
}

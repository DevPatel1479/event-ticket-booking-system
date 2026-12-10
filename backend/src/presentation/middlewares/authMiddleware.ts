import { NextFunction, Request, Response } from 'express';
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
    const authHeader = req.headers.authorization!;
    const token = authHeader.slice('Bearer '.length).trim();
    req.user = tokenService.verify(token);
    next();
  };
}

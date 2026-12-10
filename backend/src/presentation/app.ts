import express, { Express } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { prisma } from '../infrastructure/db/prismaClient';
import { PrismaUserRepository } from '../infrastructure/repositories/PrismaUserRepository';
import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher';
import { JwtTokenService } from '../infrastructure/security/JwtTokenService';
import { AuthService } from '../services/AuthService';
import { AuthController } from './controllers/AuthController';
import { errorHandler } from './middlewares/errorHandler';
import { createAuthRouter } from './routes/authRoutes';

/**
 * Express application composition root.
 * Wires infrastructure adapters into application services and HTTP routes.
 */
export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    })
  );
  app.use(express.json());

  const jwtSecret = process.env.JWT_SECRET || 'dev-secret-change-me';
  const jwtExpiresIn = (process.env.JWT_EXPIRES_IN ||
    '1d') as import('jsonwebtoken').SignOptions['expiresIn'];

  const userRepository = new PrismaUserRepository(prisma);
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(jwtSecret, jwtExpiresIn);

  const authService = new AuthService(
    userRepository,
    passwordHasher,
    tokenService
  );
  const authController = new AuthController(authService);

  app.use('/api/auth', createAuthRouter(authController));
  app.use(errorHandler);

  return app;
}

import { Request, Response } from 'express';
import { AuthService } from '../../services/AuthService';
import { registerSchema } from '../validators/authValidators';

/**
 * HTTP controller adapting /api/auth requests to AuthService use cases.
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response): Promise<void> => {
    const payload = registerSchema.parse(req.body);
    const result = await this.authService.register(payload);
    res.status(201).json(result);
  };
}

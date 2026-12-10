import { PublicUser, User } from '../domain/entities/User';
import { ConflictError, ValidationError } from '../domain/errors/DomainError';
import { IUserRepository } from '../domain/repositories/IUserRepository';
import { IPasswordHasher } from '../domain/security/IPasswordHasher';
import { ITokenService } from '../domain/security/ITokenService';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: PublicUser;
}

/**
 * Application service handling user registration and authentication.
 * Depends strictly on domain abstractions (Dependency Inversion Principle).
 */
export class AuthService {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly passwordHasher: IPasswordHasher,
    private readonly tokenService: ITokenService
  ) {}

  async register(input: RegisterInput): Promise<AuthResult> {
    const trimmedName = input.name.trim();
    const normalizedEmail = input.email.trim().toLowerCase();

    if (!trimmedName) {
      throw new ValidationError('Name is required');
    }
    if (input.password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    const createdUser = await this.userRepository.create({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
    });

    return this.buildAuthResult(createdUser);
  }

  private buildAuthResult(user: User): AuthResult {
    const token = this.tokenService.sign({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    const publicUser: PublicUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    return { token, user: publicUser };
  }
}

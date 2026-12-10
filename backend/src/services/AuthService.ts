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
    const { name, email, password } = this.validateRegistrationInput(input);

    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await this.passwordHasher.hash(password);
    const createdUser = await this.userRepository.create({
      name,
      email,
      passwordHash,
      role: 'USER',
    });

    return this.buildAuthResult(createdUser);
  }

  private validateRegistrationInput(input: RegisterInput): {
    name: string;
    email: string;
    password: string;
  } {
    if (typeof input?.name !== 'string' || !input.name.trim()) {
      throw new ValidationError('Name is required');
    }

    const name = input.name.trim();
    if (typeof input.email !== 'string') {
      throw new ValidationError('A valid email address is required');
    }

    const email = this.normalizeEmail(input.email);

    if (!this.isValidEmail(email)) {
      throw new ValidationError('A valid email address is required');
    }
    if (
      typeof input.password !== 'string' ||
      !input.password.trim() ||
      input.password.length < 6
    ) {
      throw new ValidationError('Password must be at least 6 characters long');
    }

    return { name, email, password: input.password };
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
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

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UsersRepository, toUserDTO } from '@/repositories/usersRepository';
import type {
  RegisterInput,
  LoginInput,
  AuthResponse,
  JWTPayload,
} from '@/types/auth';
import { ValidationError } from '@/lib/errors';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const JWT_EXPIRES_IN = '7d';

export class AuthService {
  constructor(private readonly usersRepository: UsersRepository) {}

  async register(input: RegisterInput): Promise<AuthResponse> {
    if (!input.email || !input.password || !input.name) {
      throw new ValidationError('Email, password e nome são obrigatórios');
    }

    if (input.password.length < 6) {
      throw new ValidationError('Senha deve ter no mínimo 6 caracteres');
    }

    const existingUser = this.usersRepository.findByEmail(input.email);
    if (existingUser) {
      throw new ValidationError('Email já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = this.usersRepository.create({
      id: crypto.randomUUID(),
      email: input.email,
      password: hashedPassword,
      name: input.name,
      created_at: new Date().toISOString(),
    });

    const token = this.generateToken({
      userId: user.id,
      email: user.email,
    });

    return {
      user: toUserDTO(user),
      token,
    };
  }

  async login(input: LoginInput): Promise<AuthResponse> {
    if (!input.email || !input.password) {
      throw new ValidationError('Email e senha são obrigatórios');
    }

    const user = this.usersRepository.findByEmail(input.email);
    if (!user) {
      throw new ValidationError('Email ou senha inválidos');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);
    if (!isPasswordValid) {
      throw new ValidationError('Email ou senha inválidos');
    }

    const token = this.generateToken({
      userId: user.id,
      email: user.email,
    });

    return {
      user: toUserDTO(user),
      token,
    };
  }

  verifyToken(token: string): JWTPayload {
    try {
      return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch {
      throw new ValidationError('Token inválido ou expirado');
    }
  }

  private generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
  }
}

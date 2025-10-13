import { AuthService } from '@/services/authService';
import { UsersRepository } from '@/repositories/usersRepository';

export function makeAuthService(): AuthService {
  const usersRepository = new UsersRepository();
  return new AuthService(usersRepository);
}

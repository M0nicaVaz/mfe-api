import { NextResponse } from 'next/server';
import { makeAuthService } from '@/factories/authServiceFactory';
import { ValidationError } from '@/lib/errors';
import { handleCorsPreflight, withCors } from '@/lib/cors';
import { UsersRepository, toUserDTO } from '@/repositories/usersRepository';

export const runtime = 'nodejs';

const authService = makeAuthService();
const usersRepository = new UsersRepository();

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return withCors(
        NextResponse.json({ message: 'Token não fornecido' }, { status: 401 }),
        request
      );
    }

    const token = authHeader.substring(7);
    const payload = authService.verifyToken(token);

    const user = usersRepository.findById(payload.userId);
    if (!user) {
      return withCors(
        NextResponse.json({ message: 'Usuário não encontrado' }, { status: 404 }),
        request
      );
    }

    return withCors(NextResponse.json({ user: toUserDTO(user) }, { status: 200 }), request);
  } catch (error) {
    if (error instanceof ValidationError) {
      return withCors(
        NextResponse.json({ message: error.message }, { status: 401 }),
        request
      );
    }

    console.error('[auth/verify] Unexpected error:', error);
    return withCors(
      NextResponse.json({ message: 'Erro ao verificar token' }, { status: 500 }),
      request
    );
  }
}

export async function OPTIONS(request: Request) {
  return handleCorsPreflight(request);
}

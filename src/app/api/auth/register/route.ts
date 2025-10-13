import { NextResponse } from 'next/server';
import { makeAuthService } from '@/factories/authServiceFactory';
import { ValidationError } from '@/lib/errors';
import { handleCorsPreflight, withCors } from '@/lib/cors';

export const runtime = 'nodejs';

const authService = makeAuthService();

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const result = await authService.register(payload);
    return withCors(NextResponse.json(result, { status: 201 }), request);
  } catch (error) {
    if (error instanceof ValidationError) {
      return withCors(
        NextResponse.json({ message: error.message }, { status: 400 }),
        request
      );
    }

    console.error('[auth/register] Unexpected error:', error);
    return withCors(
      NextResponse.json({ message: 'Erro ao registrar usuário' }, { status: 500 }),
      request
    );
  }
}

export async function OPTIONS(request: Request) {
  return handleCorsPreflight(request);
}

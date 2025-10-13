import { NextResponse } from 'next/server';
import { makeAuthService } from '@/factories/authServiceFactory';
import { ValidationError } from '@/lib/errors';
import { withCors } from '@/lib/cors';
import type { JWTPayload } from '@/types/auth';

const authService = makeAuthService();

export type AuthenticatedRequest = Request & {
  user?: JWTPayload;
};

export function withAuth<T>(
  handler: (request: AuthenticatedRequest, context: T) => Promise<NextResponse>
) {
  return async (request: Request, context: T): Promise<NextResponse> => {
    try {
      const authHeader = request.headers.get('authorization');

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return withCors(
          NextResponse.json({ message: 'Token não fornecido' }, { status: 401 }),
          request
        );
      }

      const token = authHeader.substring(7);
      const user = authService.verifyToken(token);

      const authenticatedRequest = request as AuthenticatedRequest;
      authenticatedRequest.user = user;

      return await handler(authenticatedRequest, context);
    } catch (error) {
      if (error instanceof ValidationError) {
        return withCors(
          NextResponse.json({ message: error.message }, { status: 401 }),
          request
        );
      }

      console.error('[authMiddleware] Unexpected error:', error);
      return withCors(
        NextResponse.json({ message: 'Erro de autenticação' }, { status: 401 }),
        request
      );
    }
  };
}

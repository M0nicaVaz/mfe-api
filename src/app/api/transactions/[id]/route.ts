import { NextResponse } from 'next/server';
import { makeTransactionsService } from '@/factories/transactionsServiceFactory';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { handleCorsPreflight, withCors } from '@/lib/cors';
import { withAuth } from '@/lib/authMiddleware';

export const runtime = 'nodejs';

const transactionsService = makeTransactionsService();

function handleError(request: Request, error: unknown) {
  if (error instanceof ValidationError) {
    return withCors(
      NextResponse.json({ message: error.message }, { status: 400 }),
      request
    );
  }

  if (error instanceof NotFoundError) {
    return withCors(
      NextResponse.json({ message: error.message }, { status: 404 }),
      request
    );
  }

  console.error('[transaction:id] Unexpected error:', error);
  return withCors(
    NextResponse.json({ message: 'Unexpected error' }, { status: 500 }),
    request
  );
}

function handleUnauthorized(request: Request) {
  return withCors(
    NextResponse.json({ message: 'Token inválido' }, { status: 401 }),
    request
  );
}

export const GET = withAuth(
  async (request, context: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await context.params;
      if (!request.user) {
        return handleUnauthorized(request);
      }
      const transaction = transactionsService.getById(id, request.user.userId);
      return withCors(NextResponse.json(transaction, { status: 200 }), request);
    } catch (error) {
      return handleError(request, error);
    }
  }
);

export const PUT = withAuth(
  async (request, context: { params: Promise<{ id: string }> }) => {
    try {
      const payload = await request.json();
      const { id } = await context.params;
      if (!request.user) {
        return handleUnauthorized(request);
      }
      const transaction = transactionsService.update(
        {
          ...payload,
          id,
        },
        request.user.userId
      );
      return withCors(NextResponse.json(transaction, { status: 200 }), request);
    } catch (error) {
      return handleError(request, error);
    }
  }
);

export const DELETE = withAuth(
  async (request, context: { params: Promise<{ id: string }> }) => {
    try {
      const { id } = await context.params;
      if (!request.user) {
        return handleUnauthorized(request);
      }
      const removed = await transactionsService.delete(id, request.user.userId);
      return withCors(NextResponse.json(removed, { status: 200 }), request);
    } catch (error) {
      return handleError(request, error);
    }
  }
);

export async function OPTIONS(request: Request) {
  return handleCorsPreflight(request);
}

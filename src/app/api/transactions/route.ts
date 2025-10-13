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

  console.error('[transactions] Unexpected error:', error);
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

export const GET = withAuth(async (request) => {
  if (!request.user) {
    return handleUnauthorized(request);
  }
  const transactions = transactionsService.list(request.user.userId);
  return withCors(NextResponse.json(transactions, { status: 200 }), request);
});

export const POST = withAuth(async (request) => {
  try {
    const payload = await request.json();
    if (!request.user) {
      return handleUnauthorized(request);
    }
    const transaction = transactionsService.create(
      payload,
      request.user.userId
    );
    return withCors(NextResponse.json(transaction, { status: 201 }), request);
  } catch (error) {
    return handleError(request, error);
  }
});

export async function OPTIONS(request: Request) {
  return handleCorsPreflight(request);
}

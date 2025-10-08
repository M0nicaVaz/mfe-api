import { NextResponse } from 'next/server';
import { makeTransactionsService } from '@/factories/transactionsServiceFactory';
import { NotFoundError, ValidationError } from '@/lib/errors';
import { handleCorsPreflight, withCors } from '@/lib/cors';

const transactionsService = makeTransactionsService();

function handleError(error: unknown) {
  if (error instanceof ValidationError) {
    return withCors(
      NextResponse.json({ message: error.message }, { status: 400 }),
    );
  }

  if (error instanceof NotFoundError) {
    return withCors(
      NextResponse.json({ message: error.message }, { status: 404 }),
    );
  }

  console.error('[transactions] Unexpected error:', error);
  return withCors(
    NextResponse.json({ message: 'Unexpected error' }, { status: 500 }),
  );
}

export async function GET() {
  const transactions = await transactionsService.list();
  return withCors(NextResponse.json(transactions, { status: 200 }));
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const transaction = await transactionsService.create(payload);
    return withCors(NextResponse.json(transaction, { status: 201 }));
  } catch (error) {
    return handleError(error);
  }
}

export async function OPTIONS() {
  return handleCorsPreflight();
}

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

  console.error('[transaction:id] Unexpected error:', error);
  return withCors(
    NextResponse.json({ message: 'Unexpected error' }, { status: 500 }),
  );
}

export async function GET(
  _request: Request,
  context: { params: { id: string } },
) {
  try {
    const transaction = await transactionsService.getById(context.params.id);
    return withCors(NextResponse.json(transaction, { status: 200 }));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(
  request: Request,
  context: { params: { id: string } },
) {
  try {
    const payload = await request.json();
    const transaction = await transactionsService.update({
      ...payload,
      id: context.params.id,
    });
    return withCors(NextResponse.json(transaction, { status: 200 }));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } },
) {
  try {
    const removed = await transactionsService.delete(context.params.id);
    return withCors(NextResponse.json(removed, { status: 200 }));
  } catch (error) {
    return handleError(error);
  }
}

export async function OPTIONS() {
  return handleCorsPreflight();
}

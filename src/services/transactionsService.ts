import { NotFoundError, ValidationError } from '@/lib/errors';
import { inferDirectionFromType } from '@/lib/transaction-utils';
import { TransactionsRepository } from '@/repositories/transactionsRepository';
import type {
  TransactionDTO,
  TransactionCreateInput,
  TransactionUpdateInput,
} from 'shared';

function assertValidCreateInput(input: TransactionCreateInput) {
  if (!input.clientId) {
    throw new ValidationError('clientId is required');
  }

  if (typeof input.amount !== 'number' || Number.isNaN(input.amount)) {
    throw new ValidationError('amount must be a valid number');
  }

  if (!input.date) {
    throw new ValidationError('date is required');
  }

  if (!input.type) {
    throw new ValidationError('type is required');
  }
}

function normalizeDate(date: string | undefined, fallback: string): string {
  if (!date) {
    return fallback;
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError('date must be a valid date string');
  }
  return parsed.toISOString();
}

export class TransactionsService {
  constructor(private readonly repository: TransactionsRepository) {}

  list(userId: string): TransactionDTO[] {
    return this.repository.findManyByUserId(userId);
  }

  getById(id: string, userId: string): TransactionDTO {
    const transaction = this.repository.findById(id, userId);
    if (!transaction) {
      throw new NotFoundError('Transaction not found');
    }
    return transaction;
  }

  create(input: TransactionCreateInput, userId: string): TransactionDTO {
    assertValidCreateInput(input);

    const direction =
      input.direction ?? inferDirectionFromType(input.type);

    const transaction: TransactionDTO & { userId: string } = {
      id: input.id ?? crypto.randomUUID(),
      userId,
      clientId: input.clientId,
      amount: input.amount,
      date: normalizeDate(input.date, new Date().toISOString()),
      direction,
      type: input.type,
      attachment: input.attachment,
    };

    return this.repository.create(transaction);
  }

  update(input: TransactionUpdateInput, userId: string): TransactionDTO {
    const existing = this.repository.findById(input.id, userId);
    if (!existing) {
      throw new NotFoundError('Transaction not found');
    }

    const nextType = input.type ?? existing.type;
    const nextDirection =
      input.direction ??
      (input.type ? inferDirectionFromType(input.type) : existing.direction);

    const updated: TransactionDTO & { userId: string } = {
      ...existing,
      ...input,
      userId,
      type: nextType,
      direction: nextDirection,
      date: normalizeDate(input.date, existing.date),
      attachment: input.attachment ?? existing.attachment,
    };

    return this.repository.replace(updated);
  }

  delete(id: string, userId: string): TransactionDTO {
    const removed = this.repository.delete(id, userId);
    if (!removed) {
      throw new NotFoundError('Transaction not found');
    }

    return removed;
  }
}

import { TransactionsRepository } from '@/repositories/transactionsRepository';
import { TransactionsService } from '@/services/transactionsService';

let service: TransactionsService | null = null;

export function makeTransactionsService(): TransactionsService {
  if (!service) {
    const repository = new TransactionsRepository();
    service = new TransactionsService(repository);
  }

  return service;
}

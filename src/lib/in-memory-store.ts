import { seedTransactions } from 'shared/data';
import type { TransactionDTO } from 'shared/types';

function normalizeSeedData(): TransactionDTO[] {
  return seedTransactions.map((transaction) => ({
    ...transaction,
    attachment: transaction.attachment ?? undefined,
  }));
}

let transactions: TransactionDTO[] = normalizeSeedData();

export function getTransactions(): TransactionDTO[] {
  return transactions;
}

export function setTransactions(nextTransactions: TransactionDTO[]): void {
  transactions = nextTransactions;
}

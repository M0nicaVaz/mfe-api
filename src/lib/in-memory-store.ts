import type { TransactionDTO } from 'shared';
import seedTransactions from '../../../home/src/data/mock-transactions.json';

function normalizeSeedData(): TransactionDTO[] {
  return (seedTransactions as TransactionDTO[]).map((transaction) => ({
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

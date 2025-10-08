import { getTransactions, setTransactions } from '@/lib/in-memory-store';
import type { TransactionDTO } from 'shared';

function cloneTransaction(transaction: TransactionDTO): TransactionDTO {
  return {
    ...transaction,
    attachment: transaction.attachment
      ? { ...transaction.attachment }
      : undefined,
  };
}

export class TransactionsRepository {
  findMany(): TransactionDTO[] {
    return getTransactions().map(cloneTransaction);
  }

  findById(id: string): TransactionDTO | undefined {
    const transaction = getTransactions().find((item) => item.id === id);
    if (!transaction) {
      return undefined;
    }
    return cloneTransaction(transaction);
  }

  create(transaction: TransactionDTO): TransactionDTO {
    const newTransaction = cloneTransaction(transaction);
    const current = getTransactions();
    setTransactions([newTransaction, ...current]);
    return newTransaction;
  }

  replace(transaction: TransactionDTO): TransactionDTO {
    const current = getTransactions();
    const index = current.findIndex((item) => item.id === transaction.id);
    if (index === -1) {
      throw new Error('Transaction not found');
    }

    const updated = cloneTransaction(transaction);
    const next = [...current];
    next.splice(index, 1, updated);
    setTransactions(next);
    return updated;
  }

  delete(id: string): TransactionDTO | undefined {
    const current = getTransactions();
    const index = current.findIndex((item) => item.id === id);
    if (index === -1) {
      return undefined;
    }

    const [removed] = current.splice(index, 1);
    setTransactions([...current]);
    return cloneTransaction(removed);
  }
}

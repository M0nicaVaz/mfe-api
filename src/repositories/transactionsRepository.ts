import { getDatabase, rowToTransaction } from '@/lib/database';
import type { TransactionDTO } from 'shared';

export class TransactionsRepository {
  findManyByUserId(userId: string): TransactionDTO[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM transactions WHERE userId = ? ORDER BY date DESC').all(userId);
    return rows.map(rowToTransaction);
  }

  findById(id: string, userId: string): TransactionDTO | undefined {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM transactions WHERE id = ? AND userId = ?').get(id, userId);
    if (!row) {
      return undefined;
    }
    return rowToTransaction(row);
  }

  create(transaction: TransactionDTO & { userId: string }): TransactionDTO {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO transactions (id, userId, clientId, amount, date, direction, type, attachment_key, attachment_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      transaction.id,
      transaction.userId,
      transaction.clientId,
      transaction.amount,
      transaction.date,
      transaction.direction,
      transaction.type,
      transaction.attachment?.key ?? null,
      transaction.attachment?.url ?? null
    );

    return transaction;
  }

  replace(transaction: TransactionDTO & { userId: string }): TransactionDTO {
    const db = getDatabase();
    const stmt = db.prepare(`
      UPDATE transactions
      SET clientId = ?, amount = ?, date = ?, direction = ?, type = ?, attachment_key = ?, attachment_url = ?
      WHERE id = ? AND userId = ?
    `);

    const result = stmt.run(
      transaction.clientId,
      transaction.amount,
      transaction.date,
      transaction.direction,
      transaction.type,
      transaction.attachment?.key ?? null,
      transaction.attachment?.url ?? null,
      transaction.id,
      transaction.userId
    );

    if (result.changes === 0) {
      throw new Error('Transaction not found');
    }

    return transaction;
  }

  delete(id: string, userId: string): TransactionDTO | undefined {
    const db = getDatabase();

    const transaction = this.findById(id, userId);
    if (!transaction) {
      return undefined;
    }

    const stmt = db.prepare('DELETE FROM transactions WHERE id = ? AND userId = ?');
    stmt.run(id, userId);

    return transaction;
  }
}

import { getDatabase, rowToTransaction } from '@/lib/database';
import type { TransactionDTO } from 'shared';

export class TransactionsRepository {
  findMany(): TransactionDTO[] {
    const db = getDatabase();
    const rows = db.prepare('SELECT * FROM transactions ORDER BY date DESC').all();
    return rows.map(rowToTransaction);
  }

  findById(id: string): TransactionDTO | undefined {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id);
    if (!row) {
      return undefined;
    }
    return rowToTransaction(row);
  }

  create(transaction: TransactionDTO): TransactionDTO {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO transactions (id, clientId, amount, date, direction, type, attachment_key, attachment_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      transaction.id,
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

  replace(transaction: TransactionDTO): TransactionDTO {
    const db = getDatabase();
    const stmt = db.prepare(`
      UPDATE transactions
      SET clientId = ?, amount = ?, date = ?, direction = ?, type = ?, attachment_key = ?, attachment_url = ?
      WHERE id = ?
    `);

    const result = stmt.run(
      transaction.clientId,
      transaction.amount,
      transaction.date,
      transaction.direction,
      transaction.type,
      transaction.attachment?.key ?? null,
      transaction.attachment?.url ?? null,
      transaction.id
    );

    if (result.changes === 0) {
      throw new Error('Transaction not found');
    }

    return transaction;
  }

  delete(id: string): TransactionDTO | undefined {
    const db = getDatabase();

    const transaction = this.findById(id);
    if (!transaction) {
      return undefined;
    }

    const stmt = db.prepare('DELETE FROM transactions WHERE id = ?');
    stmt.run(id);

    return transaction;
  }
}

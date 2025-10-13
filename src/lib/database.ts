import Database from 'better-sqlite3';
import path from 'path';
import { seedTransactions } from 'shared';
import type { TransactionDTO, TransactionType } from 'shared';

const DB_PATH = path.join(process.cwd(), 'data', 'transactions.db');

let db: Database.Database | null = null;

export function getDatabase(): Database.Database {
  if (db) {
    return db;
  }

  db = new Database(DB_PATH, { verbose: console.log });

  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      clientId TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      direction TEXT NOT NULL CHECK(direction IN ('income', 'outcome')),
      type TEXT NOT NULL,
      attachment_key TEXT,
      attachment_url TEXT,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  const hasUserIdColumn = db.prepare(`
    SELECT COUNT(*) as count
    FROM pragma_table_info('transactions')
    WHERE name='userId'
  `).get() as { count: number };

  if (hasUserIdColumn.count === 0) {
    db.exec(`ALTER TABLE transactions ADD COLUMN userId TEXT`);
  }

  const count = db.prepare('SELECT COUNT(*) as count FROM transactions').get() as { count: number };

  if (count.count === 0) {
    console.log('[database] Seeding initial data...');

    const defaultUser = db.prepare('SELECT id FROM users LIMIT 1').get() as { id: string } | undefined;
    const defaultUserId = defaultUser?.id || 'default-user-id';

    const insert = db.prepare(`
      INSERT INTO transactions (id, userId, clientId, amount, date, direction, type, attachment_key, attachment_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertMany = db.transaction((transactions: typeof seedTransactions) => {
      for (const transaction of transactions) {
        insert.run(
          transaction.id,
          defaultUserId,
          transaction.clientId,
          transaction.amount,
          transaction.date,
          transaction.direction,
          transaction.type,
          transaction.attachment?.key ?? null,
          transaction.attachment?.url ?? null
        );
      }
    });

    insertMany(seedTransactions);
    console.log(`[database] Seeded ${seedTransactions.length} transactions`);
  }

  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export function rowToTransaction(row: unknown): TransactionDTO & { userId?: string } {
  const r = row as Record<string, unknown>;
  return {
    id: r.id as string,
    userId: r.userId as string,
    clientId: r.clientId as string,
    amount: r.amount as number,
    date: r.date as string,
    direction: r.direction as 'income' | 'outcome',
    type: r.type as TransactionType,
    attachment: r.attachment_key && r.attachment_url
      ? {
          key: r.attachment_key as string,
          url: r.attachment_url as string,
          name: '',
          type: '',
          size: 0
        }
      : undefined,
  };
}

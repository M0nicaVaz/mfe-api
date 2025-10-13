import { getDatabase } from '@/lib/database';
import type { User, UserDTO } from '@/types/auth';

function rowToUser(row: unknown): User {
  const r = row as Record<string, unknown>;
  return {
    id: r.id as string,
    email: r.email as string,
    password: r.password as string,
    name: r.name as string,
    created_at: r.created_at as string,
  };
}

export function toUserDTO(user: User): UserDTO {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

export class UsersRepository {
  findByEmail(email: string): User | undefined {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!row) {
      return undefined;
    }
    return rowToUser(row);
  }

  findById(id: string): User | undefined {
    const db = getDatabase();
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!row) {
      return undefined;
    }
    return rowToUser(row);
  }

  create(user: User): User {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO users (id, email, password, name, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(user.id, user.email, user.password, user.name, user.created_at);

    return user;
  }
}

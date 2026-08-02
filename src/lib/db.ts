import { Pool } from "pg";
import { logger } from "./logger";
import { User, Role, UserStatus, EmailVerificationTokenData, PasswordResetTokenData } from "@/types";

const globalForPg = global as unknown as { pgPool?: Pool };

export const pool =
  globalForPg.pgPool ||
  new Pool({
    connectionString:
      process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:54321/flip4",
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

if (process.env.NODE_ENV !== "production") globalForPg.pgPool = pool;

let tablesInitialized = false;

export async function ensureTablesExist() {
  if (tablesInitialized) return;
  try {
    const client = await pool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          name TEXT,
          email TEXT UNIQUE NOT NULL,
          email_verified TIMESTAMP,
          password TEXT,
          image TEXT,
          bio TEXT DEFAULT 'Ready to play!',
          role TEXT DEFAULT 'USER',
          status TEXT DEFAULT 'OFFLINE',
          wins INT DEFAULT 0,
          losses INT DEFAULT 0,
          draws INT DEFAULT 0,
          elo_rating INT DEFAULT 1200,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS email_verification_tokens (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          token TEXT UNIQUE NOT NULL,
          expires TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS password_reset_tokens (
          id TEXT PRIMARY KEY,
          email TEXT NOT NULL,
          token TEXT UNIQUE NOT NULL,
          expires TIMESTAMP NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (email) REFERENCES users(email) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS accounts (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL,
          provider TEXT NOT NULL,
          provider_account_id TEXT NOT NULL,
          refresh_token TEXT,
          access_token TEXT,
          expires_at INT,
          token_type TEXT,
          scope TEXT,
          id_token TEXT,
          session_state TEXT,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
          UNIQUE(provider, provider_account_id)
        );

        CREATE TABLE IF NOT EXISTS sessions (
          id TEXT PRIMARY KEY,
          session_token TEXT UNIQUE NOT NULL,
          user_id TEXT NOT NULL,
          expires TIMESTAMP NOT NULL,
          FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
      `);
      tablesInitialized = true;
      logger.info("PostgreSQL database tables verified and ready.");
    } finally {
      client.release();
    }
  } catch (error) {
    logger.error("Failed to ensure PostgreSQL tables exist:", error);
  }
}

function mapUserRow(row: Record<string, unknown>): User {
  return {
    id: String(row.id),
    name: row.name ? String(row.name) : null,
    email: String(row.email),
    emailVerified: row.email_verified ? new Date(row.email_verified as string | Date) : null,
    password: row.password ? String(row.password) : null,
    image: row.image ? String(row.image) : null,
    bio: row.bio ? String(row.bio) : null,
    role: (row.role as Role) || "USER",
    status: (row.status as UserStatus) || "OFFLINE",
    wins: Number(row.wins || 0),
    losses: Number(row.losses || 0),
    draws: Number(row.draws || 0),
    eloRating: Number(row.elo_rating || 1200),
    createdAt: new Date(row.created_at as string | Date),
    updatedAt: new Date(row.updated_at as string | Date),
  };
}

export const db = {
  user: {
    async findUnique(params: { where: { id?: string; email?: string } }): Promise<User | null> {
      await ensureTablesExist();
      if (params.where.id) {
        const res = await pool.query("SELECT * FROM users WHERE id = $1 LIMIT 1", [params.where.id]);
        return res.rows[0] ? mapUserRow(res.rows[0]) : null;
      }
      if (params.where.email) {
        const res = await pool.query("SELECT * FROM users WHERE email = $1 LIMIT 1", [
          params.where.email.toLowerCase().trim(),
        ]);
        return res.rows[0] ? mapUserRow(res.rows[0]) : null;
      }
      return null;
    },

    async create(data: {
      id: string;
      email: string;
      name?: string | null;
      password?: string | null;
      image?: string | null;
      emailVerified?: Date | null;
      role?: Role;
    }): Promise<User> {
      await ensureTablesExist();
      const now = new Date();
      const res = await pool.query(
        `INSERT INTO users (id, email, name, password, image, email_verified, role, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $8)
         RETURNING *`,
        [
          data.id,
          data.email.toLowerCase().trim(),
          data.name || null,
          data.password || null,
          data.image || null,
          data.emailVerified || null,
          data.role || "USER",
          now,
        ]
      );
      return mapUserRow(res.rows[0]);
    },

    async update(params: {
      where: { id: string };
      data: Partial<{
        name: string | null;
        emailVerified: Date | null;
        password: string;
        image: string | null;
        bio: string | null;
        status: UserStatus;
        wins: number;
        losses: number;
        draws: number;
        eloRating: number;
      }>;
    }): Promise<User> {
      await ensureTablesExist();
      const setClauses: string[] = [];
      const values: unknown[] = [];
      let index = 1;

      if (params.data.name !== undefined) {
        setClauses.push(`name = $${index++}`);
        values.push(params.data.name);
      }
      if (params.data.emailVerified !== undefined) {
        setClauses.push(`email_verified = $${index++}`);
        values.push(params.data.emailVerified);
      }
      if (params.data.password !== undefined) {
        setClauses.push(`password = $${index++}`);
        values.push(params.data.password);
      }
      if (params.data.image !== undefined) {
        setClauses.push(`image = $${index++}`);
        values.push(params.data.image);
      }
      if (params.data.bio !== undefined) {
        setClauses.push(`bio = $${index++}`);
        values.push(params.data.bio);
      }
      if (params.data.status !== undefined) {
        setClauses.push(`status = $${index++}`);
        values.push(params.data.status);
      }
      if (params.data.wins !== undefined) {
        setClauses.push(`wins = $${index++}`);
        values.push(params.data.wins);
      }
      if (params.data.losses !== undefined) {
        setClauses.push(`losses = $${index++}`);
        values.push(params.data.losses);
      }
      if (params.data.draws !== undefined) {
        setClauses.push(`draws = $${index++}`);
        values.push(params.data.draws);
      }
      if (params.data.eloRating !== undefined) {
        setClauses.push(`elo_rating = $${index++}`);
        values.push(params.data.eloRating);
      }

      setClauses.push(`updated_at = $${index++}`);
      values.push(new Date());

      values.push(params.where.id);
      const query = `UPDATE users SET ${setClauses.join(", ")} WHERE id = $${index} RETURNING *`;
      const res = await pool.query(query, values);
      return mapUserRow(res.rows[0]);
    },
  },

  emailVerificationToken: {
    async create(data: { id: string; email: string; token: string; expires: Date }): Promise<EmailVerificationTokenData> {
      await ensureTablesExist();
      // Remove any existing token for this email
      await pool.query("DELETE FROM email_verification_tokens WHERE email = $1", [data.email.toLowerCase()]);
      const res = await pool.query(
        `INSERT INTO email_verification_tokens (id, email, token, expires)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [data.id, data.email.toLowerCase(), data.token, data.expires]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async findByToken(token: string): Promise<EmailVerificationTokenData | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM email_verification_tokens WHERE token = $1 LIMIT 1", [token]);
      if (!res.rows[0]) return null;
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async delete(id: string): Promise<void> {
      await ensureTablesExist();
      await pool.query("DELETE FROM email_verification_tokens WHERE id = $1", [id]);
    },
  },

  passwordResetToken: {
    async create(data: { id: string; email: string; token: string; expires: Date }): Promise<PasswordResetTokenData> {
      await ensureTablesExist();
      await pool.query("DELETE FROM password_reset_tokens WHERE email = $1", [data.email.toLowerCase()]);
      const res = await pool.query(
        `INSERT INTO password_reset_tokens (id, email, token, expires)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [data.id, data.email.toLowerCase(), data.token, data.expires]
      );
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async findByToken(token: string): Promise<PasswordResetTokenData | null> {
      await ensureTablesExist();
      const res = await pool.query("SELECT * FROM password_reset_tokens WHERE token = $1 LIMIT 1", [token]);
      if (!res.rows[0]) return null;
      const r = res.rows[0];
      return {
        id: String(r.id),
        email: String(r.email),
        token: String(r.token),
        expires: new Date(r.expires as string | Date),
        createdAt: new Date(r.created_at as string | Date),
      };
    },

    async delete(id: string): Promise<void> {
      await ensureTablesExist();
      await pool.query("DELETE FROM password_reset_tokens WHERE id = $1", [id]);
    },
  },
};

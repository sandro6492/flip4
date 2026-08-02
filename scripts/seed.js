const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

async function seed() {
  const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:54321/flip4';
  console.log(`[Seed] Connecting to PostgreSQL at ${connectionString}...`);

  const pool = new Pool({ connectionString });

  try {
    // Ensure tables exist
    await pool.query(`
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
    `);

    console.log('[Seed] Database tables ready.');
    await pool.end();
    console.log('[Seed] Seeding completed successfully.');
  } catch (error) {
    console.error('[Seed] Error during seeding:', error);
    process.exit(1);
  }
}

seed();

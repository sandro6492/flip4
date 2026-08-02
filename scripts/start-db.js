const EmbeddedPostgres = require('embedded-postgres').default;
const path = require('path');
const fs = require('fs');

const DB_PORT = process.env.DB_PORT || 54321;
const DB_USER = 'postgres';
const DB_PASS = 'postgres';
const DB_NAME = 'flip4';
const DATA_DIR = path.join(__dirname, '../.pgdata');

async function start() {
  console.log(`[DB Setup] Initializing Embedded PostgreSQL on port ${DB_PORT}...`);
  
  const pg = new EmbeddedPostgres({
    port: Number(DB_PORT),
    databaseDir: DATA_DIR,
    user: DB_USER,
    password: DB_PASS,
    persistent: true,
  });

  try {
    if (!fs.existsSync(DATA_DIR)) {
      console.log(`[DB Setup] Creating fresh PostgreSQL data cluster in ${DATA_DIR}...`);
      await pg.initialise();
    }
    await pg.start();
    console.log(`[DB Setup] PostgreSQL database server active at postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/postgres`);

    // Ensure database flip4 exists
    const { Client } = require('pg');
    const client = new Client({
      user: DB_USER,
      password: DB_PASS,
      host: 'localhost',
      port: DB_PORT,
      database: 'postgres',
    });
    await client.connect();
    const res = await client.query(`SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'`);
    if (res.rowCount === 0) {
      await client.query(`CREATE DATABASE "${DB_NAME}"`);
      console.log(`[DB Setup] Database '${DB_NAME}' created successfully.`);
    }
    await client.end();

    const dbUrl = `postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/${DB_NAME}`;
    
    // Write or update .env file
    const envPath = path.join(__dirname, '../.env');
    let envContent = '';
    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, 'utf8');
    }
    if (!envContent.includes('DATABASE_URL=')) {
      envContent += `\nDATABASE_URL="${dbUrl}"\nNEXTAUTH_SECRET="flip4-production-super-secret-key-change-me"\nNEXTAUTH_URL="http://localhost:3000"\n`;
      fs.writeFileSync(envPath, envContent);
    } else {
      envContent = envContent.replace(/DATABASE_URL=.*/, `DATABASE_URL="${dbUrl}"`);
      fs.writeFileSync(envPath, envContent);
    }

    console.log(`[DB Setup] Ready! DATABASE_URL set to ${dbUrl}`);

    // Keep process alive if called directly
    process.on('SIGINT', async () => {
      console.log('[DB Setup] Stopping PostgreSQL server...');
      await pg.stop();
      process.exit(0);
    });

  } catch (error) {
    console.error('[DB Setup] Error starting PostgreSQL:', error);
    process.exit(1);
  }
}

start();

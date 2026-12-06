import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { getDatabase, closeDatabase } from '../database/connection.mjs';
import { hashPassword } from '../lib/server/password.mjs';
import { FACULTY, RESULTS } from '../data/siteData.js';

// Load private files without logging their contents. Existing shell variables win.
if (existsSync('.env.local')) loadEnvFile('.env.local');
if (existsSync('.env')) loadEnvFile('.env');
let connection;
try {
  const db = getDatabase();
  const schema = await readFile(
    new URL('../database/schema.sql', import.meta.url),
    'utf8',
  );
  for (const statement of schema
    .replace(/^--.*$/gm, '')
    .split(';')
    .filter((value) => value.trim()))
    await db.query(statement);
  connection = await db.getConnection();
  await connection.beginTransaction();
  const [[{ count }]] = await connection.execute(
    'SELECT COUNT(*) AS count FROM academy_admins',
  );
  if (!count) {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    )
      throw new Error('Set ADMIN_EMAIL to the owner login email.');
    const hash = await hashPassword(process.env.ADMIN_PASSWORD);
    await connection.execute(
      'INSERT INTO academy_admins (id, email, password_hash) VALUES (1, ?, ?)',
      [email, hash],
    );
    for (const [table, records] of [
      ['academy_faculty', FACULTY],
      ['academy_results', RESULTS],
    ]) {
      for (const [index, record] of records.entries()) {
        await connection.execute(
          `INSERT IGNORE INTO ${table} (id, data, sort_order) VALUES (?, ?, ?)`,
          [record.id, JSON.stringify(record), index],
        );
      }
    }
    console.log('Owner created and existing faculty/results imported.');
  } else {
    console.log(
      'Schema checked. Existing owner, password, and content preserved.',
    );
  }
  await connection.commit();
  console.log('SQL setup complete. Open /admin to sign in.');
} catch (error) {
  if (connection) await connection.rollback();
  console.error(
    'Database setup failed:',
    ['DATABASE_NOT_CONFIGURED'].includes(error.code) || !error.code
      ? error.message
      : error.code,
  );
  process.exitCode = 1;
} finally {
  connection?.release();
  await closeDatabase();
}

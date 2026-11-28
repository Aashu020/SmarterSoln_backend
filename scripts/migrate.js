import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const dir = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(dir, '..', 'supabase');
const withSeed = process.argv.includes('--seed');

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const run = async () => {
  await client.connect();
  const files = fs.readdirSync(path.join(root, 'migrations')).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files) {
    console.log(`Applying ${f}`);
    await client.query(fs.readFileSync(path.join(root, 'migrations', f), 'utf8'));
  }
  if (withSeed) {
    console.log('Applying seed.sql');
    await client.query(fs.readFileSync(path.join(root, 'seed.sql'), 'utf8'));
  }
  console.log('Done');
};

run().catch((e) => { console.error(e); process.exitCode = 1; }).finally(() => client.end());

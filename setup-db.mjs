import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Client } = pg;
const connectionString = 'postgresql://postgres.lgyaeoiuxihmutrwwlmm:Anglo*2004.A@aws-1-us-east-1.pooler.supabase.com:6543/postgres';

async function setup() {
  console.log('Connecting to Supabase...');
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    const schemaFile = path.resolve('./supabase-schema.sql');
    const queries = fs.readFileSync(schemaFile, 'utf8');

    console.log('Executing schema script...');
    await client.query(queries);
    console.log('Schema successfully applied!');
  } catch (err) {
    console.error('Failed to apply schema:', err);
  } finally {
    await client.end();
  }
}

setup();

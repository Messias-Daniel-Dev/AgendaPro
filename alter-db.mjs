import pg from 'pg';

const { Client } = pg;
const connectionString = 'postgresql://postgres.lgyaeoiuxihmutrwwlmm:Anglo*2004.A@aws-1-us-east-1.pooler.supabase.com:6543/postgres';

async function alterDB() {
  console.log('Connecting to Supabase...');
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    
    console.log('Adding webhook fields to businesses table...');
    const query = `
      ALTER TABLE public.businesses 
      ADD COLUMN IF NOT EXISTS webhook_url TEXT,
      ADD COLUMN IF NOT EXISTS msg_confirmation TEXT,
      ADD COLUMN IF NOT EXISTS msg_reminder TEXT;
    `;
    
    await client.query(query);
    console.log('Fields added successfully!');
  } catch (err) {
    console.error('Failed to alter schema:', err);
  } finally {
    await client.end();
  }
}

alterDB();

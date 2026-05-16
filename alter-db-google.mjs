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
    
    console.log('Adding Google Calendar fields to businesses table...');
    const query = `
      ALTER TABLE public.businesses 
      ADD COLUMN IF NOT EXISTS google_refresh_token TEXT,
      ADD COLUMN IF NOT EXISTS google_calendar_id TEXT,
      ADD COLUMN IF NOT EXISTS sync_google_enabled BOOLEAN DEFAULT false;
    `;
    
    await client.query(query);
    console.log('Google Calendar fields added successfully!');
  } catch (err) {
    console.error('Failed to alter schema:', err);
  } finally {
    await client.end();
  }
}

alterDB();

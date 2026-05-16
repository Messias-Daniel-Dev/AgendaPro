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
    
    console.log('Adding price field to services table...');
    const query = `
      ALTER TABLE public.services 
      ADD COLUMN IF NOT EXISTS price NUMERIC(10,2) DEFAULT 0.0;
    `;
    
    await client.query(query);
    
    // Set some demo prices for existing services
    await client.query(`UPDATE public.services SET price = 50.00 WHERE name = 'Corte de Cabelo';`);
    await client.query(`UPDATE public.services SET price = 35.00 WHERE name = 'Barba Completa';`);
    await client.query(`UPDATE public.services SET price = 30.00 WHERE name = 'Manicure';`);
    await client.query(`UPDATE public.services SET price = 35.00 WHERE name = 'Pedicure';`);
    await client.query(`UPDATE public.services SET price = 40.00 WHERE name = 'Design de Sobrancelha';`);
    await client.query(`UPDATE public.services SET price = 80.00 WHERE name = 'Hidratação Capilar';`);

    console.log('Price field added successfully!');
  } catch (err) {
    console.error('Failed to alter schema:', err);
  } finally {
    await client.end();
  }
}

alterDB();

import pkg from 'pg';
const { Client } = pkg;

let client = null;

export async function initPostgres() {
  try {
    client = new Client({
      connectionString: process.env.POSTGRES_URL,
    });
    await client.connect();
    console.log('PostgreSQL client ready');
  } catch (err) {
    console.error('PostgreSQL connection error:', err);
    throw err;
  }
}

export function getPostgresClient() {
  if (!client) {
    throw new Error('PostgreSQL not initialized. Call initPostgres first.');
  }
  return client;
}

export async function executeQuery(sql) {
  const pgClient = getPostgresClient();
  try {
    const result = await pgClient.query(sql);
    return result;
  } catch (err) {
    throw {
      status: 400,
      message: err.message,
      code: err.code
    };
  }
}

export async function closePostgres() {
  if (client) {
    await client.end();
  }
}

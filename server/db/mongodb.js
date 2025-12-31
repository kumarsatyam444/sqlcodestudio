import { MongoClient } from 'mongodb';

let db = null;
let client = null;

export async function connectMongoDB() {
  try {
    client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    db = client.db('ciphersqlstudio');
    
    // Create collections if they don't exist
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    if (!collectionNames.includes('assignments')) {
      await db.createCollection('assignments');
    }
    if (!collectionNames.includes('attempts')) {
      await db.createCollection('attempts');
    }
    if (!collectionNames.includes('users')) {
      await db.createCollection('users');
    }
    
    return db;
  } catch (err) {
    console.error('MongoDB connection error:', err);
    throw err;
  }
}

export function getDB() {
  if (!db) {
    throw new Error('Database not initialized. Call connectMongoDB first.');
  }
  return db;
}

export async function closeMongoDB() {
  if (client) {
    await client.close();
  }
}

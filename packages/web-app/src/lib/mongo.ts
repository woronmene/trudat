import { MongoClient, Db, Collection } from 'mongodb';

let client: MongoClient | null = null;
let dbInstance: Db | null = null;

export async function getMongoDb(): Promise<Db> {
  if (dbInstance) return dbInstance;
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error('DATABASE_URL not set');
  client = new MongoClient(uri);
  await client.connect();
  dbInstance = client.db();
  return dbInstance;
}

export async function getSystemSettingsCollection(): Promise<Collection> {
  const db = await getMongoDb();
  return db.collection('systemSettings');
}

export async function getSystemSetting(key: string): Promise<string | null> {
  const col = await getSystemSettingsCollection();
  const doc = await col.findOne({ key });
  return (doc?.value as string) ?? null;
}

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

export async function getSystemConfigCollection(): Promise<Collection> {
  const db = await getMongoDb();
  return db.collection('systemConfig');
}

export async function getConfigValue(key: string): Promise<string | null> {
  const col = await getSystemConfigCollection();
  const doc = await col.findOne({ key });
  // values were stored as strings in seed
  return (doc?.value as string) ?? null;
}

export async function upsertConfigValue(key: string, value: string, description: string): Promise<void> {
  const col = await getSystemConfigCollection();
  await col.updateOne(
    { key },
    {
      $set: {
        key,
        value,
        description,
        type: 'string',
        isPublic: false,
      },
    },
    { upsert: true }
  );
}

// ----- systemSettings helpers (separate collection) -----
export async function getSystemSettingsCollection(): Promise<Collection> {
  const db = await getMongoDb();
  return db.collection('systemSettings');
}

export async function getSystemSetting(key: string): Promise<string | null> {
  const col = await getSystemSettingsCollection();
  const doc = await col.findOne({ key });
  return (doc?.value as string) ?? null;
}

export async function upsertSystemSetting(
  key: string,
  value: string,
  extra: Partial<{ description: string; category: string; isAdminOnly: boolean; updatedBy: string }>
): Promise<void> {
  const col = await getSystemSettingsCollection();
  await col.updateOne(
    { key },
    {
      $set: {
        key,
        value,
        description: extra.description ?? undefined,
        category: extra.category ?? undefined,
        isAdminOnly: extra.isAdminOnly ?? true,
        updatedBy: extra.updatedBy ?? undefined,
        updatedAt: new Date(),
      },
    },
    { upsert: true }
  );
}



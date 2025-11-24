// Database-agnostic index provider interface
export interface DatabaseIndexProvider {
  createIndex(collection: string, indexDefinition: IndexDefinition): Promise<void>;
  ensureIndexes(collection: string, indexDefinitions: IndexDefinition[]): Promise<void>;
  getIndexStatus(collection: string): Promise<any>;
}

// Index definition interface (database-agnostic)
export interface IndexDefinition {
  name: string;
  fields: Record<string, 1 | -1>; // 1 for ascending, -1 for descending
  options?: Record<string, any>;
}

// MongoDB implementation
export class MongoDBIndexProvider implements DatabaseIndexProvider {
  private mongoClient: any;

  constructor(mongoClient: any) {
    this.mongoClient = mongoClient;
  }

  async createIndex(collection: string, indexDefinition: IndexDefinition): Promise<void> {
    const db = this.mongoClient.db('trudat');
    const mongoCollection = db.collection(collection);
    
    await mongoCollection.createIndex(indexDefinition.fields, {
      name: indexDefinition.name,
      ...indexDefinition.options
    });
  }

  async ensureIndexes(collection: string, indexDefinitions: IndexDefinition[]): Promise<void> {
    const db = this.mongoClient.db('trudat');
    const mongoCollection = db.collection(collection);
    
    const existingIndexes = await mongoCollection.indexes();
    
    for (const indexDef of indexDefinitions) {
      const indexExists = existingIndexes.some((idx: any) => idx.name === indexDef.name);
      
      if (!indexExists) {
        console.log(`📊 Creating index: ${indexDef.name}`);
        await this.createIndex(collection, indexDef);
        console.log(`✅ Created index: ${indexDef.name}`);
      } else {
        console.log(`✅ Index already exists: ${indexDef.name}`);
      }
    }
  }

  async getIndexStatus(collection: string): Promise<any> {
    const db = this.mongoClient.db('trudat');
    const mongoCollection = db.collection(collection);
    
    const indexes = await mongoCollection.indexes();
    return {
      total: indexes.length,
      indexes: indexes.map((idx: any) => ({
        name: idx.name,
        fields: idx.key,
        size: idx.size || 'N/A'
      }))
    };
  }
}

// PostgreSQL implementation (for future use)
export class PostgreSQLIndexProvider implements DatabaseIndexProvider {
  private client: any;

  constructor(client: any) {
    this.client = client;
  }

  async createIndex(collection: string, indexDefinition: IndexDefinition): Promise<void> {
    // Convert MongoDB-style index to PostgreSQL
    const fields = Object.entries(indexDefinition.fields)
      .map(([field, direction]) => `${field} ${direction === 1 ? 'ASC' : 'DESC'}`)
      .join(', ');
    
    const query = `
      CREATE INDEX IF NOT EXISTS ${indexDefinition.name} 
      ON ${collection} (${fields})
    `;
    
    await this.client.query(query);
  }

  async ensureIndexes(collection: string, indexDefinitions: IndexDefinition[]): Promise<void> {
    for (const indexDef of indexDefinitions) {
      await this.createIndex(collection, indexDef);
    }
  }

  async getIndexStatus(collection: string): Promise<any> {
    const query = `
      SELECT 
        indexname as name,
        indexdef as definition
      FROM pg_indexes 
      WHERE tablename = $1
    `;
    
    const result = await this.client.query(query, [collection]);
    return {
      total: result.rows.length,
      indexes: result.rows
    };
  }
}

// Factory for creating the appropriate index provider
export class IndexProviderFactory {
  static createMongoDBProvider(mongoClient: any): DatabaseIndexProvider {
    return new MongoDBIndexProvider(mongoClient);
  }

  static createPostgreSQLProvider(client: any): DatabaseIndexProvider {
    return new PostgreSQLIndexProvider(client);
  }
} 
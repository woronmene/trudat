import { MongoClient } from 'mongodb';
import { DatabaseIndexProvider, IndexDefinition, IndexProviderFactory } from './DatabaseIndexProvider';

// Controlled group index manager for targeted indexing
export class ControlledGroupIndexManager {
  private static instance: ControlledGroupIndexManager;
  private mongoClient: MongoClient | null = null;
  private indexProvider: DatabaseIndexProvider | null = null;
  private isInitialized = false;

  // Controlled group user IDs (to be populated)
  private controlledGroupUserIds: Set<string> = new Set();

  // Core index definitions (same as main system)
  private static readonly CORE_INDEXES: IndexDefinition[] = [
    // Primary query index for vote distribution
    {
      name: 'poll_option_gender_date_controlled',
      fields: {
        pollNumber: 1,
        'option.text': 1,
        'demographics.gender': 1,
        createdAt: -1
      },
      options: { background: true }
    },
    // User deduplication index
    {
      name: 'user_latest_vote_controlled',
      fields: {
        userId: 1,
        createdAt: -1
      },
      options: { background: true }
    },
    // Demographics breakdown indexes
    {
      name: 'age_breakdown_controlled',
      fields: {
        'demographics.age': 1
      },
      options: { background: true }
    },
    {
      name: 'ethnicity_breakdown_controlled',
      fields: {
        'demographics.ethnicity': 1
      },
      options: { background: true }
    },
    // Location coordinates index
    {
      name: 'location_coordinates_controlled',
      fields: {
        latitude: 1,
        longitude: 1
      },
      options: { background: true }
    },
    // Compound index for complex queries
    {
      name: 'compound_demographics_controlled',
      fields: {
        pollNumber: 1,
        'option.text': 1,
        'demographics.gender': 1,
        'demographics.age': 1,
        'demographics.ethnicity': 1
      },
      options: { background: true }
    }
  ];

  private constructor() {}

  public static getInstance(): ControlledGroupIndexManager {
    if (!ControlledGroupIndexManager.instance) {
      ControlledGroupIndexManager.instance = new ControlledGroupIndexManager();
    }
    return ControlledGroupIndexManager.instance;
  }

  // Initialize the controlled group index manager
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const { getMongoDBUrl } = await import('@/lib/database-config');
      const MONGODB_URL = getMongoDBUrl();
      
      this.mongoClient = new MongoClient(MONGODB_URL);
      await this.mongoClient.connect();
      
      // Create database-agnostic index provider
      this.indexProvider = IndexProviderFactory.createMongoDBProvider(this.mongoClient);
      
      console.log('🔧 ControlledGroupIndexManager initialized');
      this.isInitialized = true;
    } catch (error) {
      console.error('❌ Failed to initialize ControlledGroupIndexManager:', error);
      throw error;
    }
  }

  // Set controlled group user IDs
  public setControlledGroupUserIds(userIds: string[]): void {
    this.controlledGroupUserIds = new Set(userIds);
    console.log(`🎯 Controlled group set with ${userIds.length} users:`, userIds);
  }

  // Get controlled group user IDs
  public getControlledGroupUserIds(): string[] {
    return Array.from(this.controlledGroupUserIds);
  }

  // Check if user is in controlled group
  public isUserInControlledGroup(userId: string): boolean {
    return this.controlledGroupUserIds.has(userId);
  }

  // Create targeted indexes for controlled group only
  public async createControlledGroupIndexes(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    if (this.controlledGroupUserIds.size === 0) {
      console.log('⚠️ No controlled group users set. Please set user IDs first.');
      return;
    }

    try {
      console.log(`🔧 Creating targeted indexes for ${this.controlledGroupUserIds.size} controlled group users...`);

      // Create a temporary collection for controlled group data
      const db = this.mongoClient!.db('trudat');
      const tempCollection = db.collection('TPVVoteIndexDemographicControlled');

      // Copy only controlled group data to temporary collection
      const controlledGroupData = await db.collection('TPVVoteIndexDemographic')
        .find({ userId: { $in: Array.from(this.controlledGroupUserIds) } })
        .toArray();

      console.log(`📊 Found ${controlledGroupData.length} records for controlled group`);

      // Clear and populate temporary collection
      await tempCollection.deleteMany({});
      if (controlledGroupData.length > 0) {
        await tempCollection.insertMany(controlledGroupData);
      }

      // Create indexes on temporary collection
      for (const indexDef of ControlledGroupIndexManager.CORE_INDEXES) {
        await this.indexProvider!.createIndex('TPVVoteIndexDemographicControlled', indexDef);
      }

      console.log('✅ Controlled group indexes created successfully');
    } catch (error) {
      console.error('❌ Error creating controlled group indexes:', error);
      throw error;
    }
  }

  // Get controlled group index status
  public async getControlledGroupIndexStatus(): Promise<any> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const status = await this.indexProvider!.getIndexStatus('TPVVoteIndexDemographicControlled');
      return {
        ...status,
        controlledGroupSize: this.controlledGroupUserIds.size,
        controlledGroupUsers: Array.from(this.controlledGroupUserIds)
      };
    } catch (error) {
      console.error('❌ Error getting controlled group index status:', error);
      throw error;
    }
  }

  // Query controlled group data with optimized indexes
  public async queryControlledGroupData(query: any): Promise<any[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const db = this.mongoClient!.db('trudat');
      const collection = db.collection('TPVVoteIndexDemographicControlled');

      // Add controlled group filter to query
      const controlledQuery = {
        ...query,
        userId: { $in: Array.from(this.controlledGroupUserIds) }
      };

      console.log('🔍 Controlled group query:', JSON.stringify(controlledQuery, null, 2));

      const results = await collection.find(controlledQuery).toArray();
      console.log(`📊 Controlled group query returned ${results.length} results`);

      return results;
    } catch (error) {
      console.error('❌ Error querying controlled group data:', error);
      throw error;
    }
  }

  // Cleanup
  public async cleanup(): Promise<void> {
    if (this.mongoClient) {
      await this.mongoClient.close();
      this.mongoClient = null;
    }
    this.isInitialized = false;
  }
}

// Export singleton instance
export const controlledGroupIndexManager = ControlledGroupIndexManager.getInstance(); 
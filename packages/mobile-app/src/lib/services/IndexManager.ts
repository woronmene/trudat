import { MongoClient } from 'mongodb';
import { DatabaseIndexProvider, IndexDefinition, IndexProviderFactory } from './DatabaseIndexProvider';

// Index manager for automatic index creation and maintenance
export class IndexManager {
  private static instance: IndexManager;
  private mongoClient: MongoClient | null = null;
  private indexProvider: DatabaseIndexProvider | null = null;
  private isInitialized = false;

  // Core index definitions (database-agnostic)
  private static readonly CORE_INDEXES: IndexDefinition[] = [
    // Primary query index for vote distribution
    {
      name: 'poll_option_gender_date',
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
      name: 'user_latest_vote',
      fields: {
        userId: 1,
        createdAt: -1
      },
      options: { background: true }
    },
    // Demographics breakdown indexes
    {
      name: 'age_breakdown',
      fields: {
        'demographics.age': 1
      },
      options: { background: true }
    },
    {
      name: 'ethnicity_breakdown',
      fields: {
        'demographics.ethnicity': 1
      },
      options: { background: true }
    },
    // Location coordinates index
    {
      name: 'location_coordinates',
      fields: {
        latitude: 1,
        longitude: 1
      },
      options: { background: true }
    },
    // Compound index for complex queries
    {
      name: 'compound_demographics',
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

  public static getInstance(): IndexManager {
    if (!IndexManager.instance) {
      IndexManager.instance = new IndexManager();
    }
    return IndexManager.instance;
  }

  // Initialize the index manager
  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const { getMongoDBUrl } = await import('@/lib/database-config');
      const MONGODB_URL = getMongoDBUrl();
      
      this.mongoClient = new MongoClient(MONGODB_URL);
      await this.mongoClient.connect();
      
      // Create database-agnostic index provider
      this.indexProvider = IndexProviderFactory.createMongoDBProvider(this.mongoClient);
      
      console.log('🔧 IndexManager initialized with MongoDB provider');
      this.isInitialized = true;
    } catch (error) {
      console.error('❌ Failed to initialize IndexManager:', error);
      throw error;
    }
  }

  // Ensure all core indexes exist
  public async ensureCoreIndexes(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      console.log('🔧 Ensuring core indexes exist...');

      // Use database-agnostic provider
      await this.indexProvider!.ensureIndexes('TPVVoteIndexDemographic', IndexManager.CORE_INDEXES);

      console.log('✅ All core indexes verified');
    } catch (error) {
      console.error('❌ Error ensuring core indexes:', error);
      throw error;
    }
  }

  // Create index if it doesn't exist (legacy method - now handled by provider)
  private async createIndexIfNotExists(collection: any, indexDef: IndexDefinition): Promise<void> {
    // This method is now deprecated - use the provider instead
    console.log(`⚠️ createIndexIfNotExists is deprecated - use provider instead`);
  }

  // Auto-create indexes when new vote is added
  public async onVoteAdded(pollNumber: string): Promise<void> {
    try {
      // Ensure indexes exist (this is fast if they already exist)
      await this.ensureCoreIndexes();
      
      // Log for monitoring
      console.log(`🔍 Indexes verified after vote added to poll: ${pollNumber}`);
    } catch (error) {
      console.error('❌ Error in onVoteAdded:', error);
      // Don't throw - this shouldn't break vote processing
    }
  }

  // Auto-create indexes when new user joins
  public async onUserJoined(userId: string): Promise<void> {
    try {
      // Ensure indexes exist (this is fast if they already exist)
      await this.ensureCoreIndexes();
      
      // Log for monitoring
      console.log(`🔍 Indexes verified after user joined: ${userId}`);
    } catch (error) {
      console.error('❌ Error in onUserJoined:', error);
      // Don't throw - this shouldn't break user registration
    }
  }

  // Get index status for monitoring
  public async getIndexStatus(): Promise<any> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const status = await this.indexProvider!.getIndexStatus('TPVVoteIndexDemographic');
      return {
        ...status,
        core: IndexManager.CORE_INDEXES.length
      };
    } catch (error) {
      console.error('❌ Error getting index status:', error);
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
export const indexManager = IndexManager.getInstance(); 
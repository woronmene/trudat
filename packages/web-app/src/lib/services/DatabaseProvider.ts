/**
 * Database provider interface for database-agnostic operations
 */
export interface DatabaseProvider {
  /**
   * Query demographic data from the indexed collection
   */
  queryDemographics(query: any): Promise<any[]>;
  
  /**
   * Aggregate demographic data using pipeline (MongoDB) or throw error (DynamoDB)
   */
  aggregateDemographics(pipeline: any[]): Promise<any[]>;
  
  /**
   * Get connection status
   */
  isConnected(): boolean;
  
  /**
   * Close database connection
   */
  close(): Promise<void>;
}

/**
 * MongoDB implementation of DatabaseProvider
 */
export class MongoDBProvider implements DatabaseProvider {
  private mongoClient: any;
  private db: any;
  private collection: any;
  private isConnectedFlag = false;

  constructor(mongoClient: any, dbName: string, collectionName: string) {
    this.mongoClient = mongoClient;
    this.db = mongoClient.db(dbName);
    this.collection = this.db.collection(collectionName);
  }

  async queryDemographics(query: any): Promise<any[]> {
    if (!this.isConnectedFlag) {
      throw new Error('Database not connected');
    }
    
    try {
      // Check if we need to filter by option text
      const optionTextFilter = query._optionTextFilter;
      delete query._optionTextFilter; // Remove the filter from the query object
      
      let results = await this.collection.find(query).toArray();
      
      // If option text filtering is needed, join with options collection
      if (optionTextFilter) {
        const optionsCollection = this.db.collection('Option');
        
        // Get all option IDs for this poll
        const options = await optionsCollection.find({
          pollNumber: query.pollNumber
        }).toArray();
        
        // Create a map of optionId to option text
        const optionIdToText = new Map();
        options.forEach(option => {
          // Use _id (ObjectId) as the key
          optionIdToText.set(option._id.toString(), option.text);
        });
        
        // Filter results by option text
        results = results.filter(result => {
          // Convert optionId to string for comparison
          const optionIdString = result.optionId ? result.optionId.toString() : null;
          const optionText = optionIdToText.get(optionIdString);
          return optionText === optionTextFilter;
        });
      }
      
      return results;
    } catch (error) {
      console.error('MongoDB query error:', error);
      throw error;
    }
  }

  /**
   * Optimized aggregation query for demographic breakdowns
   * Much faster for large datasets (1M+ votes)
   */
  async aggregateDemographics(pipeline: any[]): Promise<any[]> {
    if (!this.isConnectedFlag) {
      throw new Error('Database not connected');
    }
    
    try {
      return await this.collection.aggregate(pipeline).toArray();
    } catch (error) {
      console.error('MongoDB aggregation error:', error);
      throw error;
    }
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }

  async close(): Promise<void> {
    if (this.mongoClient) {
      await this.mongoClient.close();
      this.isConnectedFlag = false;
    }
  }

  setConnected(connected: boolean): void {
    this.isConnectedFlag = connected;
  }
}

/**
 * DynamoDB implementation of DatabaseProvider (for production)
 */
export class DynamoDBProvider implements DatabaseProvider {
  private dynamoClient: any;
  private tableName: string;
  private isConnectedFlag = false;

  constructor(dynamoClient: any, tableName: string = 'TPVVoteIndexDemographic') {
    this.dynamoClient = dynamoClient;
    this.tableName = tableName;
  }

  async queryDemographics(query: any): Promise<any[]> {
    if (!this.isConnectedFlag) {
      throw new Error('Database not connected');
    }

    try {
      // Convert MongoDB-style query to DynamoDB query
      const dynamoQuery = this.buildDynamoDBQuery(query);
      const result = await this.dynamoClient.query(dynamoQuery).promise();
      return result.Items || [];
    } catch (error) {
      console.error('DynamoDB query error:', error);
      throw error;
    }
  }

  /**
   * DynamoDB doesn't support aggregation pipelines like MongoDB
   * This method is provided for interface compatibility but will throw an error
   */
  async aggregateDemographics(pipeline: any[]): Promise<any[]> {
    throw new Error('Aggregation pipelines are not supported in DynamoDB. Use queryDemographics instead.');
  }

  isConnected(): boolean {
    return this.isConnectedFlag;
  }

  async close(): Promise<void> {
    // DynamoDB client doesn't need explicit closing
    this.isConnectedFlag = false;
  }

  setConnected(connected: boolean): void {
    this.isConnectedFlag = connected;
  }

  private buildDynamoDBQuery(mongoQuery: any): any {
    // Build DynamoDB query parameters
    const queryParams: any = {
      TableName: this.tableName,
      KeyConditionExpression: '',
      ExpressionAttributeNames: {},
      ExpressionAttributeValues: {}
    };

    let conditionExpressions: string[] = [];
    let attributeCounter = 1;

    // Handle pollNumber (partition key)
    if (mongoQuery.pollNumber) {
      const pollKey = `#poll${attributeCounter}`;
      const pollValue = `:poll${attributeCounter}`;
      queryParams.ExpressionAttributeNames[pollKey] = 'pollNumber';
      queryParams.ExpressionAttributeValues[pollValue] = mongoQuery.pollNumber;
      conditionExpressions.push(`${pollKey} = ${pollValue}`);
      attributeCounter++;
    }

    // Handle option text (sort key)
    if (mongoQuery['option.text']) {
      const optionKey = `#option${attributeCounter}`;
      const optionValue = `:option${attributeCounter}`;
      queryParams.ExpressionAttributeNames[optionKey] = 'optionText';
      queryParams.ExpressionAttributeValues[optionValue] = mongoQuery['option.text'];
      conditionExpressions.push(`${optionKey} = ${optionValue}`);
      attributeCounter++;
    }

    // Handle gender filter
    if (mongoQuery['demographics.gender']) {
      const genderKey = `#gender${attributeCounter}`;
      const genderValue = `:gender${attributeCounter}`;
      queryParams.ExpressionAttributeNames[genderKey] = 'demographics.gender';
      queryParams.ExpressionAttributeValues[genderValue] = mongoQuery['demographics.gender'];
      conditionExpressions.push(`${genderKey} = ${genderValue}`);
      attributeCounter++;
    }

    // Handle latest vote filter
    if (mongoQuery.isLatestVote) {
      const latestKey = `#latest${attributeCounter}`;
      const latestValue = `:latest${attributeCounter}`;
      queryParams.ExpressionAttributeNames[latestKey] = 'isLatestVote';
      queryParams.ExpressionAttributeValues[latestValue] = true;
      conditionExpressions.push(`${latestKey} = ${latestValue}`);
      attributeCounter++;
    }

    // Handle date range
    if (mongoQuery.createdAt) {
      if (mongoQuery.createdAt.$gte) {
        const dateKey = `#date${attributeCounter}`;
        const dateValue = `:date${attributeCounter}`;
        queryParams.ExpressionAttributeNames[dateKey] = 'createdAt';
        queryParams.ExpressionAttributeValues[dateValue] = mongoQuery.createdAt.$gte.toISOString();
        conditionExpressions.push(`${dateKey} >= ${dateValue}`);
        attributeCounter++;
      }
      if (mongoQuery.createdAt.$lt) {
        const dateKey = `#date${attributeCounter}`;
        const dateValue = `:date${attributeCounter}`;
        queryParams.ExpressionAttributeNames[dateKey] = 'createdAt';
        queryParams.ExpressionAttributeValues[dateValue] = mongoQuery.createdAt.$lt.toISOString();
        conditionExpressions.push(`${dateKey} < ${dateValue}`);
        attributeCounter++;
      }
    }

    // Set the key condition expression
    if (conditionExpressions.length > 0) {
      queryParams.KeyConditionExpression = conditionExpressions.join(' AND ');
    }

    return queryParams;
  }
}

/**
 * Factory for creating database providers
 */
export class DatabaseProviderFactory {
  private static provider: DatabaseProvider | null = null;

  static async createProvider(): Promise<DatabaseProvider> {
    if (this.provider) {
      return this.provider;
    }

    const databaseType = process.env.DATABASE_TYPE || 'mongodb';
    
    // Force MongoDB for development if DATABASE_TYPE is not explicitly set
    if (!process.env.DATABASE_TYPE && process.env.NODE_ENV === 'development') {
    }
    
    if (databaseType === 'mongodb') {
      const { MongoClient } = await import('mongodb');
      const mongoClient = new MongoClient(process.env.DATABASE_URL || '');
      await mongoClient.connect();
      
      const provider = new MongoDBProvider(mongoClient, 'trudat', 'TPVVoteIndexDemographic');
      provider.setConnected(true);
      this.provider = provider;
      
      return provider;
    } else if (databaseType === 'dynamodb') {
      try {
        // Dynamic import to avoid webpack bundling issues
        const AWS = await import('aws-sdk').catch(() => {
          throw new Error('aws-sdk not available');
        });
        
        // Configure AWS SDK
        const dynamoConfig: any = {
          region: process.env.AWS_REGION || 'us-east-1'
        };
        
        // Use local DynamoDB for development if specified
        if (process.env.DYNAMODB_ENDPOINT) {
          dynamoConfig.endpoint = process.env.DYNAMODB_ENDPOINT;
        }
        
        // Use AWS credentials if provided
        if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
          dynamoConfig.accessKeyId = process.env.AWS_ACCESS_KEY_ID;
          dynamoConfig.secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;
        }
        
        const dynamoClient = new AWS.DynamoDB.DocumentClient(dynamoConfig);
        const tableName = process.env.DYNAMODB_TABLE_NAME || 'TPVVoteIndexDemographic';
        
        const provider = new DynamoDBProvider(dynamoClient, tableName);
        provider.setConnected(true);
        this.provider = provider;
        return provider;
      } catch (error) {
        console.warn('⚠️ DynamoDB package not available, falling back to MongoDB:', error);
        // Fall back to MongoDB if DynamoDB is not available
        const { MongoClient } = await import('mongodb');
        const mongoClient = new MongoClient(process.env.DATABASE_URL || 'mongodb://localhost:27017/trudat');
        await mongoClient.connect();
        
        const provider = new MongoDBProvider(mongoClient, 'trudat', 'TPVVoteIndexDemographic');
        provider.setConnected(true);
        this.provider = provider;
        
        return provider;
      }
    } else {
      throw new Error(`Unsupported database type: ${databaseType}`);
    }
  }

  static getProvider(): DatabaseProvider | null {
    return this.provider;
  }

  static async closeProvider(): Promise<void> {
    if (this.provider) {
      await this.provider.close();
      this.provider = null;
    }
  }
}
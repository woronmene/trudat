/**
 * Centralized Database Configuration
 * Handles both MongoDB (development) and DynamoDB (production) connections
 */

export interface DatabaseConfig {
  type: 'mongodb' | 'dynamodb';
  url: string;
  isProduction: boolean;
  region?: string;
  tableName?: string;
}

export const getDatabaseConfig = (): DatabaseConfig => {
  const databaseType = (process.env.DATABASE_TYPE || 'mongodb') as 'mongodb' | 'dynamodb';
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }
  
  const config: DatabaseConfig = {
    type: databaseType,
    url: databaseUrl,
    isProduction: process.env.NODE_ENV === 'production',
    region: process.env.AWS_REGION || 'us-east-1',
    tableName: process.env.DYNAMODB_TABLE_NAME || 'TPVVoteIndexDemographic'
  };
  
  return config;
};

// Legacy support for existing code
export const getMongoDBUrl = (): string => {
  const config = getDatabaseConfig();
  return config.url;
};

// Validation function
export const validateDatabaseConfig = (): boolean => {
  try {
    const config = getDatabaseConfig();
    console.log('✅ Database configuration validated:', {
      type: config.type,
      isProduction: config.isProduction,
      hasUrl: !!config.url
    });
    return true;
  } catch (error) {
    console.error('❌ Database configuration error:', error);
    return false;
  }
};

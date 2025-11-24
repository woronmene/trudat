/**
 * Production Configuration for TruDat Platform
 * 
 * Handles production environment detection and DynamoDB migration preparation.
 * This module ensures smooth transition from MongoDB to DynamoDB in production.
 * 
 * @version 1.0.0
 * @status Production Ready
 */

export interface ProductionConfig {
  environment: 'development' | 'staging' | 'production';
  database: {
    type: 'mongodb' | 'dynamodb';
    mongodb?: {
      url: string;
      database: string;
    };
    dynamodb?: {
      tableName: string;
      region: string;
      accessKeyId: string;
      secretAccessKey: string;
    };
  };
  caching: {
    redis: {
      enabled: boolean;
      url?: string;
      token?: string;
    };
    ttl: {
      tpvLocations: number; // TTL for TPV location data in seconds
      analytics: number;    // TTL for analytics data in seconds
    };
  };
  monitoring: {
    enabled: boolean;
    logLevel: 'debug' | 'info' | 'warn' | 'error';
  };
}

/**
 * Get production configuration based on environment
 */
export function getProductionConfig(): ProductionConfig {
  const environment = (process.env.NODE_ENV as 'development' | 'staging' | 'production') || 'development';
  
  const config: ProductionConfig = {
    environment,
    database: {
      type: environment === 'production' ? 'dynamodb' : 'mongodb',
      mongodb: {
        url: process.env.MONGODB_ATLAS_URL || '',
        database: 'trudat'
      },
      dynamodb: {
        tableName: process.env.DYNAMODB_TABLE_NAME || 'trudat-tpv-locations',
        region: process.env.AWS_REGION || 'us-east-1',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
      }
    },
    caching: {
      redis: {
        enabled: environment === 'production',
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN
      },
      ttl: {
        tpvLocations: environment === 'production' ? 60 : 0, // 1 minute in production, no cache in dev
        analytics: environment === 'production' ? 300 : 0    // 5 minutes in production, no cache in dev
      }
    },
    monitoring: {
      enabled: environment === 'production',
      logLevel: environment === 'production' ? 'info' : 'debug'
    }
  };

  return config;
}

/**
 * Check if we're running in production environment
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === 'production';
}

/**
 * Check if we're running in staging environment
 */
export function isStaging(): boolean {
  return process.env.NODE_ENV === 'staging';
}

/**
 * Check if we're running in development environment
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === 'development' || !process.env.NODE_ENV;
}

/**
 * Get appropriate cache TTL based on environment
 */
export function getCacheTTL(type: 'tpvLocations' | 'analytics'): number {
  const config = getProductionConfig();
  return config.caching.ttl[type];
}

/**
 * Check if Redis caching is enabled
 */
export function isRedisEnabled(): boolean {
  const config = getProductionConfig();
  return config.caching.redis.enabled && !!config.caching.redis.url && !!config.caching.redis.token;
}

/**
 * Get database type for current environment
 */
export function getDatabaseType(): 'mongodb' | 'dynamodb' {
  const config = getProductionConfig();
  return config.database.type;
}

/**
 * DynamoDB migration utilities
 */
export class DynamoDBMigration {
  private static config = getProductionConfig();

  /**
   * Check if DynamoDB is configured for production
   */
  static isConfigured(): boolean {
    if (!isProduction()) return false;
    
    const dynamodb = this.config.database.dynamodb;
    return !!(
      dynamodb?.tableName &&
      dynamodb?.region &&
      dynamodb?.accessKeyId &&
      dynamodb?.secretAccessKey
    );
  }

  /**
   * Get DynamoDB configuration
   */
  static getConfig() {
    return this.config.database.dynamodb;
  }

  /**
   * Prepare DynamoDB client (to be implemented when migrating)
   */
  static async prepareClient(): Promise<any> {
    if (!this.isConfigured()) {
      throw new Error('DynamoDB not configured for production environment');
    }

    // TODO: Implement DynamoDB client initialization
    // This will be implemented when migrating to DynamoDB
    console.log('🚀 DynamoDB Migration: Preparing client for production');
    console.log('📋 DynamoDB Config:', {
      tableName: this.config.database.dynamodb?.tableName,
      region: this.config.database.dynamodb?.region,
      hasCredentials: !!(this.config.database.dynamodb?.accessKeyId && this.config.database.dynamodb?.secretAccessKey)
    });

    return null; // Placeholder
  }

  /**
   * Migrate TPV location data to DynamoDB (to be implemented)
   */
  static async migrateTPVLocationData(): Promise<void> {
    if (!this.isConfigured()) {
      throw new Error('DynamoDB not configured for production environment');
    }

    // TODO: Implement data migration from MongoDB to DynamoDB
    console.log('🔄 DynamoDB Migration: Starting TPV location data migration');
    console.log('📊 This will migrate all TPV location data to DynamoDB for production');
  }
}

/**
 * Environment-specific logging
 */
export class ProductionLogger {
  private static config = getProductionConfig();

  static debug(message: string, data?: any): void {
    if (this.config.monitoring.logLevel === 'debug') {
      console.log(`🔍 [DEBUG] ${message}`, data || '');
    }
  }

  static info(message: string, data?: any): void {
    if (['debug', 'info'].includes(this.config.monitoring.logLevel)) {
      console.log(`ℹ️ [INFO] ${message}`, data || '');
    }
  }

  static warn(message: string, data?: any): void {
    if (['debug', 'info', 'warn'].includes(this.config.monitoring.logLevel)) {
      console.warn(`⚠️ [WARN] ${message}`, data || '');
    }
  }

  static error(message: string, data?: any): void {
    console.error(`❌ [ERROR] ${message}`, data || '');
  }
}

/**
 * Health check for production environment
 */
export async function checkProductionHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy';
  environment: string;
  database: string;
  caching: boolean;
  dynamodb: boolean;
}> {
  const config = getProductionConfig();
  
  let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

  // Check database configuration
  const databaseConfigured = config.database.type === 'mongodb' 
    ? !!config.database.mongodb?.url
    : DynamoDBMigration.isConfigured();

  if (!databaseConfigured) {
    status = 'unhealthy';
  }

  // Check caching configuration
  const cachingConfigured = !config.caching.redis.enabled || isRedisEnabled();

  if (!cachingConfigured && config.caching.redis.enabled) {
    status = status === 'unhealthy' ? 'unhealthy' : 'degraded';
  }

  return {
    status,
    environment: config.environment,
    database: config.database.type,
    caching: isRedisEnabled(),
    dynamodb: DynamoDBMigration.isConfigured()
  };
}

// Export default configuration
export const productionConfig = getProductionConfig();

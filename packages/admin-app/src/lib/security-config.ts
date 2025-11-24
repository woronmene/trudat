/**
 * Security Configuration
 * Centralized configuration for all security features
 */

export interface SecurityEnvironmentConfig {
  // Database Security
  database: {
    type: 'mongodb' | 'dynamodb';
    url: string;
    encryptionEnabled: boolean;
  };
  
  // Authentication & Authorization
  auth: {
    enabled: boolean;
    strictMode: boolean;
    warningMode: boolean;
    protectedRoutes: string[];
    publicRoutes: string[];
    adminRoutes: string[];
  };
  
  // Security Headers
  headers: {
    enabled: boolean;
    strictMode: boolean;
    cspEnabled: boolean;
    hstsEnabled: boolean;
  };
  
  // Rate Limiting
  rateLimit: {
    enabled: boolean;
    windowMs: number;
    maxRequests: number;
    blockDuration: number;
  };
  
  // Environment
  environment: {
    isProduction: boolean;
    isDevelopment: boolean;
    nodeEnv: string;
  };
  
  // Secrets
  secrets: {
    nextAuthSecret: string;
    jwtSecret: string;
    cronSecret: string;
  };
}

export const getSecurityConfig = (): SecurityEnvironmentConfig => {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';
  const isDevelopment = nodeEnv === 'development';
  
  return {
    database: {
      type: (process.env.DATABASE_TYPE || 'mongodb') as 'mongodb' | 'dynamodb',
      url: process.env.DATABASE_URL || '',
      encryptionEnabled: process.env.DATABASE_ENCRYPTION === 'true' || isProduction,
    },
    
    auth: {
      enabled: process.env.AUTH_MIDDLEWARE_ENABLED === 'true',
      strictMode: process.env.AUTH_STRICT_MODE === 'true' || isProduction,
      warningMode: process.env.AUTH_WARNING_MODE === 'true' || isDevelopment,
      protectedRoutes: process.env.PROTECTED_ROUTES?.split(',') || [
        '/admin',
        '/api/admin',
        '/api/polls/create',
        '/api/polls/update',
        '/api/polls/delete',
        '/api/user',
        '/api/settings'
      ],
      publicRoutes: process.env.PUBLIC_ROUTES?.split(',') || [
        '/api/public',
        '/api/polls/[pollNumber]',
        '/api/analytics/public',
        '/share',
        '/embed'
      ],
      adminRoutes: process.env.ADMIN_ROUTES?.split(',') || [
        '/admin'
      ],
    },
    
    headers: {
      enabled: process.env.SECURITY_HEADERS_ENABLED !== 'false', // Default: true
      strictMode: process.env.SECURITY_STRICT_MODE === 'true' || isProduction,
      cspEnabled: process.env.CSP_ENABLED !== 'false', // Default: true
      hstsEnabled: process.env.HSTS_ENABLED !== 'false' && isProduction, // Only in production
    },
    
    rateLimit: {
      enabled: process.env.RATE_LIMITING_ENABLED === 'true',
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
      maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
      blockDuration: parseInt(process.env.RATE_LIMIT_BLOCK_DURATION || '900000'), // 15 minutes
    },
    
    environment: {
      isProduction,
      isDevelopment,
      nodeEnv,
    },
    
    secrets: {
      nextAuthSecret: process.env.NEXTAUTH_SECRET || '',
      jwtSecret: process.env.JWT_SECRET || '',
      cronSecret: process.env.CRON_SECRET_KEY || '',
    },
  };
};

/**
 * Validate security configuration
 */
export const validateSecurityConfig = (): { valid: boolean; errors: string[] } => {
  const config = getSecurityConfig();
  const errors: string[] = [];
  
  // Check required secrets
  if (!config.secrets.nextAuthSecret) {
    errors.push('NEXTAUTH_SECRET is required');
  }
  
  if (!config.database.url) {
    errors.push('DATABASE_URL is required');
  }
  
  // Check for weak secrets in production
  if (config.environment.isProduction) {
    if (config.secrets.nextAuthSecret.length < 32) {
      errors.push('NEXTAUTH_SECRET should be at least 32 characters in production');
    }
    
    if (config.secrets.jwtSecret && config.secrets.jwtSecret.length < 32) {
      errors.push('JWT_SECRET should be at least 32 characters in production');
    }
    
    if (config.secrets.cronSecret && config.secrets.cronSecret.length < 32) {
      errors.push('CRON_SECRET_KEY should be at least 32 characters in production');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Get security status summary
 */
export const getSecurityStatus = (): {
  overall: 'secure' | 'warning' | 'insecure';
  details: Record<string, string>;
} => {
  const config = getSecurityConfig();
  const details: Record<string, string> = {};
  let secureCount = 0;
  let totalChecks = 0;
  
  // Check authentication
  totalChecks++;
  if (config.auth.enabled) {
    details.auth = '✅ Enabled';
    secureCount++;
  } else {
    details.auth = '⚠️  Disabled';
  }
  
  // Check security headers
  totalChecks++;
  if (config.headers.enabled) {
    details.headers = '✅ Enabled';
    secureCount++;
  } else {
    details.headers = '⚠️  Disabled';
  }
  
  // Check rate limiting
  totalChecks++;
  if (config.rateLimit.enabled) {
    details.rateLimit = '✅ Enabled';
    secureCount++;
  } else {
    details.rateLimit = '⚠️  Disabled';
  }
  
  // Check environment
  totalChecks++;
  if (config.environment.isProduction) {
    details.environment = '✅ Production';
    secureCount++;
  } else {
    details.environment = '⚠️  Development';
  }
  
  // Check secrets
  totalChecks++;
  const secretsValid = validateSecurityConfig().valid;
  if (secretsValid) {
    details.secrets = '✅ Valid';
    secureCount++;
  } else {
    details.secrets = '❌ Invalid';
  }
  
  // Determine overall status
  let overall: 'secure' | 'warning' | 'insecure';
  const percentage = (secureCount / totalChecks) * 100;
  
  if (percentage >= 80) {
    overall = 'secure';
  } else if (percentage >= 60) {
    overall = 'warning';
  } else {
    overall = 'insecure';
  }
  
  return { overall, details };
};

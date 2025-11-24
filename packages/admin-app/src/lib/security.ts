import { NextRequest, NextResponse } from 'next/server';

// Security configuration for production
export const SECURITY_CONFIG = {
  // GPS coordinate precision (higher = less precise, more secure)
  GPS_PRECISION: 2, // Round to 2 decimal places (~1km precision)
  
  // User levels that can access sensitive data
  SENSITIVE_DATA_LEVELS: ['gold', 'platinum'],
  
  // Admin roles (canonical names)
  ADMIN_ROLES: ['OwnerAdmin','SuperAdmin','ContentAdmin','LegalAdmin','FinanceAdmin','SystemAdmin','AnalyticsAdmin'],
  
  // Rate limiting
  RATE_LIMIT: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
  },
  
  // CORS settings
  CORS: {
    origin: process.env.NODE_ENV === 'production' 
      ? [process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'https://yourdomain.com'] 
      : [process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'],
    credentials: true
  }
};

// Security headers for all responses
export function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    response.headers.set('Content-Security-Policy', 
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self';"
    );
  }
  
  return response;
}

// Sanitize GPS coordinates to prevent exact location tracking
export function sanitizeCoordinates(lat: number | null, lng: number | null): { lat: number | null, lng: number | null } {
  if (lat === null || lng === null) {
    return { lat: null, lng: null };
  }
  
  // Round to specified precision
  const precision = Math.pow(10, SECURITY_CONFIG.GPS_PRECISION);
  return {
    lat: Math.round(lat * precision) / precision,
    lng: Math.round(lng * precision) / precision
  };
}

// Check if user can access sensitive data
export function canAccessSensitiveData(userLevel?: string): boolean {
  if (!userLevel) return false;
  return SECURITY_CONFIG.SENSITIVE_DATA_LEVELS.includes(userLevel.toLowerCase());
}

// Check if user is admin
export function isAdmin(userRole?: string): boolean {
  if (!userRole) return false;
  return SECURITY_CONFIG.ADMIN_ROLES.includes(userRole.toLowerCase());
}

// Sanitize user data for public responses
export function sanitizeUserData(user: any): any {
  if (!user) return null;
  
  return {
    id: user.id,
    username: user.username,
    userLevel: user.userLevel,
    // Remove sensitive fields
    // email: undefined,
    // phoneNumber: undefined,
    // firstName: undefined,
    // lastName: undefined,
    // dateOfBirth: undefined,
    // address: undefined
  };
}

// Sanitize vote data to remove sensitive information
export function sanitizeVoteData(vote: any): any {
  if (!vote) return null;
  
  const sanitized = {
    id: vote.id,
    optionId: vote.optionId,
    createdAt: vote.createdAt,
    // Remove GPS coordinates unless user has proper access
    latitude: null,
    longitude: null,
    // Remove user ID unless admin
    userId: null
  };
  
  return sanitized;
}

// Validate and sanitize API request
export function validateApiRequest(request: NextRequest): { isValid: boolean; error?: string } {
  const userAgent = request.headers.get('user-agent');
  const origin = request.headers.get('origin');
  
  // Basic validation
  if (!userAgent) {
    return { isValid: false, error: 'Missing user agent' };
  }
  
  // Check for suspicious patterns
  if (userAgent.includes('bot') || userAgent.includes('crawler')) {
    return { isValid: false, error: 'Bot access not allowed' };
  }
  
  return { isValid: true };
}

// Log security events
export function logSecurityEvent(event: string, details: any, userId?: string) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    event,
    userId: userId || 'anonymous',
    details,
    ip: 'client-ip', // Would be set by middleware
    userAgent: 'user-agent' // Would be set by middleware
  };
  
  // In production, this should go to a secure logging service
}

// Export security middleware
export const securityMiddleware = {
  addSecurityHeaders,
  sanitizeCoordinates,
  canAccessSensitiveData,
  isAdmin,
  sanitizeUserData,
  sanitizeVoteData,
  validateApiRequest,
  logSecurityEvent
}; 
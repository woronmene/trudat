import { NextRequest, NextResponse } from 'next/server';

/**
 * Enhanced Security Headers Middleware
 * Can be safely enabled/disabled via environment variables
 */

export interface SecurityConfig {
  enabled: boolean;
  strictMode: boolean;
  cspEnabled: boolean;
  hstsEnabled: boolean;
}

export const getSecurityConfig = (): SecurityConfig => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  return {
    enabled: process.env.SECURITY_HEADERS_ENABLED !== 'false', // Default: true
    strictMode: process.env.SECURITY_STRICT_MODE === 'true' || isProduction,
    cspEnabled: process.env.CSP_ENABLED !== 'false', // Default: true
    hstsEnabled: process.env.HSTS_ENABLED !== 'false' && isProduction, // Only in production
  };
};

export function addEnhancedSecurityHeaders(
  request: NextRequest,
  response: NextResponse
): NextResponse {
  const config = getSecurityConfig();
  
  if (!config.enabled) {
    return response; // Skip if disabled
  }

  // Basic security headers (always safe)
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // Content Security Policy (configurable)
  if (config.cspEnabled) {
    const csp = config.strictMode
      ? "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none';"
      : "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:;";
    
    response.headers.set('Content-Security-Policy', csp);
  }

  // HTTP Strict Transport Security (production only)
  if (config.hstsEnabled) {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  // Additional security headers
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('X-Download-Options', 'noopen');
  response.headers.set('X-Permitted-Cross-Domain-Policies', 'none');

  // Cache control for sensitive pages
  const sensitivePaths = ['/login', '/admin', '/api/auth'];
  const isSensitivePath = sensitivePaths.some(path => 
    request.nextUrl.pathname.startsWith(path)
  );
  
  if (isSensitivePath) {
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    response.headers.set('Pragma', 'no-cache');
    response.headers.set('Expires', '0');
    response.headers.set('Surrogate-Control', 'no-store');
  }

  return response;
}

/**
 * Safe middleware wrapper that won't break the application
 */
export function withEnhancedSecurity(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const response = await handler(request);
      return addEnhancedSecurityHeaders(request, response);
    } catch (error) {
      console.warn('Security middleware error:', error);
      // Always return a response, don't break the app
      const fallbackResponse = NextResponse.next();
      return addEnhancedSecurityHeaders(request, fallbackResponse);
    }
  };
}

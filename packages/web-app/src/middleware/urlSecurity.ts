import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/utils/secureHash';

// Rate limiter instance for URL security
const urlRateLimiter = createRateLimiter();

// Patterns that look like potential URL guessing attempts
const suspiciousPatterns = [
  /^[0-9]+$/, // Sequential numbers
  /^[a-f0-9]{8,}$/, // Hex strings (potential UUIDs)
  /^(admin|user|test|demo|example)/i, // Common test patterns
  /^(poll|vote|comment|forum)/i, // Common resource patterns
];

// Check if a URL parameter looks suspicious
function isSuspiciousParameter(param: string): boolean {
  return suspiciousPatterns.some(pattern => pattern.test(param));
}

// Log suspicious access attempts
function logSuspiciousAccess(req: NextRequest, reason: string) {
  const clientIP = req.ip || req.headers.get('x-forwarded-for') || 'unknown';
  const userAgent = req.headers.get('user-agent') || 'unknown';
  const url = req.url;
  
  console.warn(`[URL Security] Suspicious access detected:`, {
    ip: clientIP,
    userAgent,
    url,
    reason,
    timestamp: new Date().toISOString()
  });
}

export function urlSecurityMiddleware(req: NextRequest): NextResponse | null {
  const url = new URL(req.url);
  const pathname = url.pathname;
  
  // Check for dynamic routes that might be targets for URL guessing
  const dynamicRoutes = [
    '/polls/',
    '/public-polls/',
    '/forums/',
    '/analytics',
    '/api/public/polls/',
    '/api/polls/'
  ];
  
  const isDynamicRoute = dynamicRoutes.some(route => pathname.startsWith(route));
  
  if (isDynamicRoute) {
    // Extract the dynamic parameter (e.g., pollNumber)
    const pathSegments = pathname.split('/');
    const dynamicParam = pathSegments[pathSegments.length - 1];
    
    // Skip security checks for legitimate API endpoints
    const legitimateEndpoints = ['demographics', 'analytics', 'reactions', 'comments', 'votes'];
    if (legitimateEndpoints.includes(dynamicParam)) {
      return null; // Allow legitimate API endpoints
    }
    
    if (dynamicParam && dynamicParam !== '') {
      // Check if the parameter looks suspicious
      if (isSuspiciousParameter(dynamicParam)) {
        logSuspiciousAccess(req, `Suspicious parameter pattern: ${dynamicParam}`);
        
        // Rate limit based on IP address
        const clientIP = req.ip || req.headers.get('x-forwarded-for') || 'unknown';
        const identifier = `url_guess_${clientIP}`;
        
        if (!urlRateLimiter.checkLimit(identifier, 5, 300000)) { // 5 attempts per 5 minutes
          logSuspiciousAccess(req, 'Rate limit exceeded for URL guessing');
          return new NextResponse('Too many requests', { status: 429 });
        }
      }
      
      // Additional security checks for API routes
      if (pathname.startsWith('/api/')) {
        // Check for common attack patterns
        const attackPatterns = [
          /\.\./, // Directory traversal
          /[<>]/, // XSS attempts
          /script/i, // Script injection
          /union/i, // SQL injection
        ];
        
        if (attackPatterns.some(pattern => pattern.test(dynamicParam))) {
          logSuspiciousAccess(req, `Potential attack pattern detected: ${dynamicParam}`);
          return new NextResponse('Invalid request', { status: 400 });
        }
      }
    }
  }
  
  return null; // Continue with normal processing
}

// Enhanced headers for security
export function addSecurityHeaders(response: NextResponse): NextResponse {
  // Prevent clickjacking
  response.headers.set('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  response.headers.set('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection
  response.headers.set('X-XSS-Protection', '1; mode=block');
  
  // Referrer policy
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Content Security Policy (basic)
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  );
  
  return response;
} 
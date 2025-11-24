import { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

// Suspicious activity patterns
const SUSPICIOUS_PATTERNS = {
  // Rapid requests
  rapidRequests: {
    threshold: 10,
    windowMs: 1000, // 1 second
  },
  // Unusual user agents
  suspiciousUserAgents: [
    'bot',
    'crawler',
    'spider',
    'scraper',
    'curl',
    'wget',
    'python',
    'java',
    'perl',
    'ruby',
    'php',
  ],
  // Suspicious IP patterns
  suspiciousIPs: [
    // Add known malicious IP ranges here
  ],
  // Suspicious request patterns
  suspiciousPaths: [
    '/admin',
    '/wp-admin',
    '/phpmyadmin',
    '/.env',
    '/config',
    '/backup',
    '/.git',
  ],
};

// In-memory store for tracking rapid requests (in production, use Redis)
const requestTracker = new Map<string, number[]>();

export async function suspiciousActivityCheck(request: NextRequest): Promise<boolean> {
  try {
    const ip = request.ip || 'unknown';
    const userAgent = request.headers.get('user-agent') || '';
    const path = request.nextUrl.pathname;
    
    // Check for suspicious user agents
    const isSuspiciousUserAgent = SUSPICIOUS_PATTERNS.suspiciousUserAgents.some(
      pattern => userAgent.toLowerCase().includes(pattern.toLowerCase())
    );
    
    if (isSuspiciousUserAgent) {
      console.warn(`Suspicious user agent detected: ${userAgent}`);
      return true;
    }
    
    // Check for suspicious paths
    const isSuspiciousPath = SUSPICIOUS_PATTERNS.suspiciousPaths.some(
      suspiciousPath => path.toLowerCase().includes(suspiciousPath.toLowerCase())
    );
    
    if (isSuspiciousPath) {
      console.warn(`Suspicious path accessed: ${path}`);
      return true;
    }
    
    // Check for rapid requests
    const now = Date.now();
    const recentRequests = requestTracker.get(ip) || [];
    
    // Remove old requests outside the window
    const filteredRequests = recentRequests.filter(
      timestamp => now - timestamp < SUSPICIOUS_PATTERNS.rapidRequests.windowMs
    );
    
    // Add current request
    filteredRequests.push(now);
    requestTracker.set(ip, filteredRequests);
    
    // Check if too many requests in the window
    if (filteredRequests.length > SUSPICIOUS_PATTERNS.rapidRequests.threshold) {
      console.warn(`Rapid requests detected from IP: ${ip}`);
      return true;
    }
    
    // Check for authenticated user with suspicious behavior
    const token = await getToken({ req: request });
    if (token) {
      // Additional checks for authenticated users can be added here
      // For example, checking for unusual access patterns, etc.
    }
    
    return false;
  } catch (error) {
    console.error('Suspicious activity check error:', error);
    // On error, allow the request to proceed
    return false;
  }
}

// Clean up old entries periodically (in production, this would be handled by Redis TTL)
setInterval(() => {
  const now = Date.now();
  for (const [ip, requests] of requestTracker.entries()) {
    const filteredRequests = requests.filter(
      timestamp => now - timestamp < SUSPICIOUS_PATTERNS.rapidRequests.windowMs
    );
    if (filteredRequests.length === 0) {
      requestTracker.delete(ip);
    } else {
      requestTracker.set(ip, filteredRequests);
    }
  }
}, 60000); // Clean up every minute

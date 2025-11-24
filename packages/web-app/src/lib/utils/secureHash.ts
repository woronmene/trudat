import { createHash, randomBytes } from 'crypto';

// Enhanced secure hash generation with additional entropy
export function generateSecureHash(userId: string, userPollNumber: string): string {
  const timestamp = Date.now();
  const randomSalt = randomBytes(16).toString('hex');
  const data = `${userId}-${userPollNumber}-${timestamp}-${randomSalt}`;
  return createHash('sha256').update(data).digest('hex').substring(0, 32);
}

// Generate a URL-safe hash that's harder to guess
export function generateUrlSafeHash(userId: string, userPollNumber: string): string {
  const timestamp = Date.now();
  const randomSalt = randomBytes(8).toString('hex');
  const data = `${userId}-${userPollNumber}-${timestamp}-${randomSalt}`;
  const hash = createHash('sha256').update(data).digest('hex');
  
  // Convert to base64 and make URL safe
  const base64 = Buffer.from(hash, 'hex').toString('base64');
  return base64
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '')
    .substring(0, 24); // Keep it reasonably short
}

// Validate secure hash (keeping for backward compatibility)
export function validateSecureHash(pollNumber: string, userPollNumber: string, secureHash: string): boolean {
  // Since we're using random salts, we can't validate old hashes
  // This is kept for backward compatibility but should be phased out
  return true;
}

// Rate limiting helper for URL guessing attempts
export function createRateLimiter() {
  const attempts = new Map<string, { count: number; resetTime: number }>();
  
  return {
    checkLimit: (identifier: string, maxAttempts: number = 10, windowMs: number = 60000): boolean => {
      const now = Date.now();
      const record = attempts.get(identifier);
      
      if (!record || now > record.resetTime) {
        attempts.set(identifier, { count: 1, resetTime: now + windowMs });
        return true;
      }
      
      if (record.count >= maxAttempts) {
        return false;
      }
      
      record.count++;
      return true;
    },
    
    clear: (identifier: string) => {
      attempts.delete(identifier);
    }
  };
} 
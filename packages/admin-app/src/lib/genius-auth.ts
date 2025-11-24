import crypto from 'crypto';

export function generateApiKey(): string {
  // Generate a secure API key with prefix for TruDat GENIUS
  const prefix = 'genius_';
  const randomBytes = crypto.randomBytes(32).toString('hex');
  return `${prefix}${randomBytes}`;
}

export function validateApiKeyFormat(apiKey: string): boolean {
  // Validate API key format
  const geniusPattern = /^genius_[a-f0-9]{64}$/;
  return geniusPattern.test(apiKey);
}

export function hashApiKey(apiKey: string): string {
  // Hash API key for secure storage (if needed)
  return crypto.createHash('sha256').update(apiKey).digest('hex');
} 
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

/**
 * Safely fetch server session with error handling
 * Now that we've fixed the root cause (data type mismatch), this should rarely be needed
 */
export async function getSafeServerSession() {
  try {
    return await getServerSession(authOptions);
  } catch (error) {
    console.error('Session error (JWT decryption failed):', error);
    
    // If it's a JWT decryption error, log additional context
    if (error instanceof Error && error.message.includes('decryption operation failed')) {
      console.error('JWT decryption failed - this usually means:');
      console.error('1. NEXTAUTH_SECRET has changed since tokens were created');
      console.error('2. Browser cookies contain old JWT tokens');
      console.error('3. Solution: Clear browser cookies or update NEXTAUTH_SECRET');
    }
    
    // Return null instead of throwing to prevent app crashes
    return null;
  }
}

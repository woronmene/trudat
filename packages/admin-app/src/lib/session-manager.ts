import { PrismaClient } from '@prisma/client';
import { NextRequest } from 'next/server';

const prisma = new PrismaClient();

export interface SessionInfo {
  platform: 'web' | 'mobile';
  deviceId?: string;
  userAgent?: string;
  ipAddress?: string;
}

export class SessionManager {
  /**
   * Check if user can create a new session for the given platform
   * Returns true if allowed, false if another session exists
   */
  static async canCreateSession(userId: string, platform: 'web' | 'mobile'): Promise<boolean> {
    try {
      // Check for existing active session for this user and platform
      const existingSession = await prisma.session.findFirst({
        where: {
          userId,
          platform,
          expires: {
            gt: new Date()
          }
        }
      });

      return !existingSession; // Can create if no existing session
    } catch (error) {
      console.error('Error checking session availability:', error);
      return false; // Fail safe - don't allow if error
    }
  }

  /**
   * Create a new session and invalidate any existing sessions for the same platform
   */
  static async createSession(
    userId: string, 
    sessionToken: string, 
    expires: Date, 
    sessionInfo: SessionInfo
  ): Promise<void> {
    try {
      // First, invalidate any existing sessions for this user and platform
      await this.invalidatePlatformSessions(userId, sessionInfo.platform);

      // Create new session
      await prisma.session.create({
        data: {
          sessionToken,
          userId,
          expires,
          platform: sessionInfo.platform,
          deviceId: sessionInfo.deviceId,
          userAgent: sessionInfo.userAgent,
          ipAddress: sessionInfo.ipAddress,
          lastActive: new Date()
        }
      });
    } catch (error) {
      console.error('Error creating session:', error);
      throw error;
    }
  }

  /**
   * Invalidate all sessions for a user on a specific platform
   */
  static async invalidatePlatformSessions(userId: string, platform: 'web' | 'mobile'): Promise<void> {
    try {
      await prisma.session.deleteMany({
        where: {
          userId,
          platform,
          expires: {
            gt: new Date()
          }
        }
      });
    } catch (error) {
      console.error('Error invalidating platform sessions:', error);
      throw error;
    }
  }

  /**
   * Invalidate a specific session by token
   */
  static async invalidateSession(sessionToken: string): Promise<void> {
    try {
      await prisma.session.delete({
        where: {
          sessionToken
        }
      });
    } catch (error) {
      console.error('Error invalidating session:', error);
      throw error;
    }
  }

  /**
   * Update session last active time
   */
  static async updateSessionActivity(sessionToken: string): Promise<void> {
    try {
      await prisma.session.update({
        where: {
          sessionToken
        },
        data: {
          lastActive: new Date()
        }
      });
    } catch (error) {
      console.error('Error updating session activity:', error);
      // Don't throw error for activity updates
    }
  }

  /**
   * Get session info from request
   */
  static getSessionInfo(request: NextRequest): SessionInfo {
    const userAgent = request.headers.get('user-agent') || '';
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    // Determine platform based on user agent
    const isMobile = /Mobile|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
    const platform: 'web' | 'mobile' = isMobile ? 'mobile' : 'web';
    
    // Generate device ID from user agent and IP (simplified)
    const deviceId = this.generateDeviceId(userAgent, ipAddress);

    return {
      platform,
      deviceId,
      userAgent,
      ipAddress
    };
  }

  /**
   * Generate a simple device ID from user agent and IP
   */
  private static generateDeviceId(userAgent: string, ipAddress: string): string {
    const combined = `${userAgent}-${ipAddress}`;
    // Simple hash function
    let hash = 0;
    for (let i = 0; i < combined.length; i++) {
      const char = combined.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Clean up expired sessions
   */
  static async cleanupExpiredSessions(): Promise<void> {
    try {
      await prisma.session.deleteMany({
        where: {
          expires: {
            lt: new Date()
          }
        }
      });
    } catch (error) {
      console.error('Error cleaning up expired sessions:', error);
    }
  }

  /**
   * Get active sessions for a user
   */
  static async getUserSessions(userId: string) {
    try {
      return await prisma.session.findMany({
        where: {
          userId,
          expires: {
            gt: new Date()
          }
        },
        orderBy: {
          lastActive: 'desc'
        }
      });
    } catch (error) {
      console.error('Error getting user sessions:', error);
      return [];
    }
  }
}

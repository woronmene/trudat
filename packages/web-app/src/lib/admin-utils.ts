import { NextRequest } from 'next/server';
import prisma from './prisma';

export interface RequestInfo {
  ip: string;
  userAgent: string;
  timestamp: Date;
  path: string;
  method: string;
}

export async function getRequestInfo(req: NextRequest): Promise<RequestInfo> {
  const ip = req.headers.get('x-forwarded-for') || 
             req.headers.get('x-real-ip') || 
             'unknown';
  
  const userAgent = req.headers.get('user-agent') || 'unknown';
  
  return {
    ip: ip.toString(),
    userAgent,
    timestamp: new Date(),
    path: req.nextUrl.pathname,
    method: req.method
  };
}

export interface AuditLogEntry {
  action: string;
  userId?: string;
  details: Record<string, any>;
  ip: string;
  userAgent: string;
  timestamp: Date;
}

export async function createAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    // For now, we'll just log to console
    // In a real implementation, this would be stored in the database
    console.log('AUDIT LOG:', {
      ...entry,
      timestamp: entry.timestamp.toISOString()
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}

export async function isAdmin(userId: string): Promise<boolean> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { userLevel: true }
    });
    
    return user?.userLevel === 'platinum';
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
}

export async function requireAdmin(userId: string): Promise<boolean> {
  const adminStatus = await isAdmin(userId);
  if (!adminStatus) {
    throw new Error('Admin access required');
  }
  return true;
} 
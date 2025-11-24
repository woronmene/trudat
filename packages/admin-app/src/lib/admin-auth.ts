import { NextRequest, NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { hasPermission as checkPermission } from './admin-roles';

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'fallback-secret-key'
);

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  isActive: boolean;
}

export interface AdminSession {
  admin: AdminUser;
  expires: string;
}

/**
 * Create a secure JWT token for admin authentication
 */
export async function createAdminToken(admin: AdminUser): Promise<string> {
  const token = await new SignJWT({ 
    adminId: admin.id,
    email: admin.email,
    role: admin.role,
    type: 'admin'
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);

  return token;
}

/**
 * Verify and decode admin JWT token
 */
export async function verifyAdminToken(token: string): Promise<AdminUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    
    if (payload.type !== 'admin') {
      return null;
    }

    // Fetch fresh admin data from database
    const admin = await prisma.adminUser.findUnique({
      where: { id: payload.adminId as string },
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
      },
    });

    if (!admin || !admin.isActive) {
      return null;
    }

    return {
      ...admin,
      displayName: admin.displayName || admin.email, // Fallback to email if displayName is null
    };
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

/**
 * Authenticate admin with email and password
 */
export async function authenticateAdmin(
  email: string, 
  password: string
): Promise<{ success: boolean; admin?: AdminUser; error?: string }> {
  try {
    // Normalize email to lowercase for case-insensitive lookup
    const normalizedEmail = email.trim().toLowerCase();
    
    // Find admin by email (case-insensitive)
    const admin = await prisma.adminUser.findFirst({
      where: { 
        email: { equals: normalizedEmail, mode: 'insensitive' },
        isActive: true 
      },
    });

    if (!admin) {
      return { success: false, error: 'Invalid credentials' };
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, admin.hashedPassword);
    if (!isValidPassword) {
      // Log failed attempt
      await prisma.adminLoginAttempt.create({
        data: {
          email: admin.email,
          success: false,
          reason: 'INVALID_PASSWORD',
        },
      });
      return { success: false, error: 'Invalid credentials' };
    }

    // Log successful attempt
    await prisma.adminLoginAttempt.create({
      data: {
        email: admin.email,
        success: true,
      },
    });

    // Update last login
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { 
        lastLoginAt: new Date(),
        loginAttempts: 0 
      },
    });

    return {
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        displayName: admin.displayName || 'Admin',
        role: admin.role,
        isActive: admin.isActive,
      },
    };
  } catch (error) {
    console.error('Admin authentication error:', error);
    return { success: false, error: 'Authentication failed' };
  }
}

/**
 * Set admin session cookie
 */
export async function setAdminSession(admin: AdminUser): Promise<void> {
  const token = await createAdminToken(admin);
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  const cookieStore = await cookies();
  cookieStore.set('admin-session', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    expires,
    path: '/',
  });
}

/**
 * Get admin session from cookie
 */
export async function getAdminSession(): Promise<AdminUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('admin-session')?.value;

    if (!token) {
      return null;
    }

    return await verifyAdminToken(token);
  } catch (error) {
    console.error('Session retrieval error:', error);
    return null;
  }
}

/**
 * Clear admin session
 */
export async function clearAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete('admin-session');
}

/**
 * Check if admin has required role (legacy function - use hasPermission instead)
 */
export function hasAdminRole(admin: AdminUser, requiredRole: string): boolean {
  const roleHierarchy = {
    'OwnerAdmin': 100,
    'SuperAdmin': 90,
    'SystemAdmin': 80,
    'ContentAdmin': 70,
    'LegalAdmin': 60,
    'FinanceAdmin': 50,
    'SubscriptionAdmin': 40,
    'AnalyticsAdmin': 30,
  };

  const adminLevel = roleHierarchy[admin.role as keyof typeof roleHierarchy] || 0;
  const requiredLevel = roleHierarchy[requiredRole as keyof typeof roleHierarchy] || 0;

  return adminLevel >= requiredLevel;
}

/**
 * Check if admin has a specific permission
 */
export function hasPermission(admin: AdminUser, permission: string): boolean {
  return checkPermission(admin.role as any, permission);
}

/**
 * Middleware helper to check admin authentication
 */
export async function requireAdminAuth(
  request: NextRequest,
  requiredRole?: string,
  requiredPermission?: string
): Promise<{ admin: AdminUser } | NextResponse> {
  const admin = await getAdminSession();

  if (!admin) {
    return NextResponse.json(
      { error: 'Authentication required' },
      { status: 401 }
    );
  }

  // Check role-based access (legacy)
  if (requiredRole && !hasAdminRole(admin, requiredRole)) {
    return NextResponse.json(
      { error: 'Insufficient permissions' },
      { status: 403 }
    );
  }

  // Check permission-based access (new)
  if (requiredPermission && !hasPermission(admin, requiredPermission)) {
    return NextResponse.json(
      { error: 'Insufficient permissions' },
      { status: 403 }
    );
  }

  return { admin };
}

import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { AdminRole } from '@/lib/admin-roles';
import { canCreateRole, getCreatableRoles } from '@/lib/admin-hierarchy';
import { isStrongPassword, validatePassword } from '@/lib/password-validation';

/**
 * Get all admin users
 */
export async function GET(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request, undefined, 'users.manage');
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin } = authResult;

    // Only OwnerAdmin and SuperAdmin can view admin users
    if (!['OwnerAdmin', 'SuperAdmin'].includes(admin.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const admins = await prisma.adminUser.findMany({
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
        lastLoginAt: true,
        loginAttempts: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ admins });
  } catch (error) {
    console.error('Error fetching admin users:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Create a new admin user
 */
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request, undefined, 'users.manage');
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin } = authResult;

    // Only OwnerAdmin and SuperAdmin can create admin users
    if (!['OwnerAdmin', 'SuperAdmin'].includes(admin.role)) {
      return NextResponse.json(
        { error: 'Only OwnerAdmin and SuperAdmin can create admin users' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email, password, displayName, role } = body;

    // Validation
    if (!email || !password || !role) {
      return NextResponse.json(
        { error: 'Email, password, and role are required' },
        { status: 400 }
      );
    }

    // Normalize email to lowercase
    const normalizedEmail = email.trim().toLowerCase();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { 
          error: 'Password does not meet security requirements',
          details: passwordValidation.errors,
          suggestions: passwordValidation.suggestions
        },
        { status: 400 }
      );
    }

    // Validate role using hierarchy rules
    if (!canCreateRole(admin.role as AdminRole, role as AdminRole)) {
      return NextResponse.json(
        { error: `You cannot create admins with the ${role} role` },
        { status: 403 }
      );
    }

    // Check if email already exists (case-insensitive)
    const existing = await prisma.adminUser.findFirst({ 
      where: { 
        email: { equals: normalizedEmail, mode: 'insensitive' }
      }
    });
    if (existing) {
      return NextResponse.json(
        { error: 'Admin with this email already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create admin user
    const newAdmin = await prisma.adminUser.create({
      data: {
        email: normalizedEmail,
        hashedPassword,
        displayName: displayName || normalizedEmail.split('@')[0],
        role,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

    // Log the creation
    await prisma.adminLoginAttempt.create({
      data: {
        email: admin.email,
        success: true,
        reason: `Created new admin: ${email} with role: ${role}`,
      },
    });

    return NextResponse.json({
      success: true,
      admin: newAdmin,
      message: 'Admin created successfully',
    });
  } catch (error) {
    console.error('Error creating admin user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
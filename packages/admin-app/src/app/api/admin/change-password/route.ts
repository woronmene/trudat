import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { validatePassword } from '@/lib/password-validation';

/**
 * Change admin password (secure password change for OwnerAdmin and others)
 */
export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request);
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin } = authResult;

    const body = await request.json();
    const { currentPassword, newPassword, confirmPassword } = body;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return NextResponse.json(
        { error: 'Current password, new password, and confirmation are required' },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: 'New password and confirmation do not match' },
        { status: 400 }
      );
    }

    if (currentPassword === newPassword) {
      return NextResponse.json(
        { error: 'New password must be different from current password' },
        { status: 400 }
      );
    }

    // Get current admin data
    const currentAdmin = await prisma.adminUser.findUnique({
      where: { id: admin.id },
    });

    if (!currentAdmin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      );
    }

    // Verify current password
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, currentAdmin.hashedPassword);
    if (!isCurrentPasswordValid) {
      // Log failed attempt
      await prisma.adminLoginAttempt.create({
        data: {
          email: currentAdmin.email,
          success: false,
          reason: 'INVALID_CURRENT_PASSWORD',
        },
      });

      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 401 }
      );
    }

    // Validate new password strength
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return NextResponse.json(
        { 
          error: 'New password does not meet security requirements',
          details: passwordValidation.errors,
          suggestions: passwordValidation.suggestions
        },
        { status: 400 }
      );
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { 
        hashedPassword: hashedNewPassword,
        updatedAt: new Date(),
      },
    });

    // Log successful password change
    await prisma.adminLoginAttempt.create({
      data: {
        email: currentAdmin.email,
        success: true,
        reason: 'PASSWORD_CHANGED',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Password changed successfully',
    });
  } catch (error) {
    console.error('Error changing password:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

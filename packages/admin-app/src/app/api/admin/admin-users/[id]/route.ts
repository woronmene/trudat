import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { AdminRole } from '@/lib/admin-roles';
import { canManageRole, canDeleteRole } from '@/lib/admin-hierarchy';

/**
 * Get a specific admin user
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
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

    const targetAdmin = await prisma.adminUser.findUnique({
      where: { id },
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
    });

    if (!targetAdmin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ admin: targetAdmin });
  } catch (error) {
    console.error('Error fetching admin user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Update an admin user
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await requireAdminAuth(request, undefined, 'users.manage');
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin: currentAdmin } = authResult;

    // Only OwnerAdmin and SuperAdmin can update admin users
    if (!['OwnerAdmin', 'SuperAdmin'].includes(currentAdmin.role)) {
      return NextResponse.json(
        { error: 'Only OwnerAdmin and SuperAdmin can update admin users' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { email, displayName, role, isActive, password } = body;

    // Get the target admin
    const targetAdmin = await prisma.adminUser.findUnique({
      where: { id: id },
    });

    if (!targetAdmin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      );
    }

    // Prevent self-modification of critical fields
    if (currentAdmin.id === id) {
      if (role && role !== targetAdmin.role) {
        return NextResponse.json(
          { error: 'You cannot change your own role' },
          { status: 403 }
        );
      }
      if (isActive === false) {
        return NextResponse.json(
          { error: 'You cannot deactivate yourself' },
          { status: 403 }
        );
      }
    }

    // Check if trying to modify OwnerAdmin
    if (targetAdmin.role === 'OwnerAdmin' && currentAdmin.role !== 'OwnerAdmin') {
      return NextResponse.json(
        { error: 'Only OwnerAdmin can modify other OwnerAdmins' },
        { status: 403 }
      );
    }

    // Validate role if provided using hierarchy rules
    if (role) {
      if (!canManageRole(currentAdmin.role as AdminRole, role as AdminRole)) {
        return NextResponse.json(
          { error: `You cannot assign the ${role} role` },
          { status: 403 }
        );
      }
    }

    // Check email uniqueness if changing email
    if (email && email !== targetAdmin.email) {
      const existing = await prisma.adminUser.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json(
          { error: 'Email already in use' },
          { status: 409 }
        );
      }
    }

    // Prepare update data
    const updateData: any = {};
    if (email) updateData.email = email;
    if (displayName) updateData.displayName = displayName;
    if (role) updateData.role = role;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;
    if (password) {
      updateData.hashedPassword = await bcrypt.hash(password, 12);
    }

    // Update admin
    const updatedAdmin = await prisma.adminUser.update({
      where: { id: id },
      data: updateData,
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
    });

    // Log the update
    await prisma.adminLoginAttempt.create({
      data: {
        email: currentAdmin.email,
        success: true,
        reason: `Updated admin: ${targetAdmin.email}`,
      },
    });

    return NextResponse.json({
      success: true,
      admin: updatedAdmin,
      message: 'Admin updated successfully',
    });
  } catch (error) {
    console.error('Error updating admin user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * Delete an admin user
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authResult = await requireAdminAuth(request, undefined, 'users.manage');
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin: currentAdmin } = authResult;

    // Only OwnerAdmin and SuperAdmin can delete admin users
    if (!['OwnerAdmin', 'SuperAdmin'].includes(currentAdmin.role)) {
      return NextResponse.json(
        { error: 'Only OwnerAdmin and SuperAdmin can delete admin users' },
        { status: 403 }
      );
    }

    // Get the target admin
    const targetAdmin = await prisma.adminUser.findUnique({
      where: { id: id },
    });

    if (!targetAdmin) {
      return NextResponse.json(
        { error: 'Admin not found' },
        { status: 404 }
      );
    }

    // Prevent self-deletion
    if (currentAdmin.id === id) {
      return NextResponse.json(
        { error: 'You cannot delete yourself' },
        { status: 403 }
      );
    }

    // Prevent deletion of OwnerAdmin
    if (targetAdmin.role === 'OwnerAdmin') {
      return NextResponse.json(
        { error: 'Cannot delete OwnerAdmin' },
        { status: 403 }
      );
    }

    // Check if admin can delete this role using hierarchy rules
    if (!canDeleteRole(currentAdmin.role as AdminRole, targetAdmin.role as AdminRole)) {
      return NextResponse.json(
        { error: `You cannot delete admins with the ${targetAdmin.role} role` },
        { status: 403 }
      );
    }

    // Delete admin
    await prisma.adminUser.delete({
      where: { id: id },
    });

    // Log the deletion
    await prisma.adminLoginAttempt.create({
      data: {
        email: currentAdmin.email,
        success: true,
        reason: `Deleted admin: ${targetAdmin.email}`,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Admin deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting admin user:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

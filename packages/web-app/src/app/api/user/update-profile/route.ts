import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { dateOfBirth, gender, ethnicity } = await request.json();

    // Validate required fields
    if (!dateOfBirth) {
      return NextResponse.json(
        { error: 'Date of birth is required' },
        { status: 400 }
      );
    }

    // Validate date of birth
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    // Check if user has had birthday this year
    const hasHadBirthday = monthDiff > 0 || (monthDiff === 0 && today.getDate() >= birthDate.getDate());
    const actualAge = hasHadBirthday ? age : age - 1;
    
    if (actualAge < 13) {
      return NextResponse.json(
        { error: 'You must be at least 13 years old to use this platform' },
        { status: 400 }
      );
    }

    // Update user profile
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: {
        dateOfBirth: birthDate,
        gender: gender || null,
        ethnicity: ethnicity || null,
      },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        userLevel: true,
        emailVerified: true,
        phoneVerified: true,
        dateOfBirth: true,
        gender: true,
        ethnicity: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        phoneNumber: updatedUser.phoneNumber,
        userLevel: updatedUser.userLevel,
        emailVerified: !!updatedUser.emailVerified,
        phoneVerified: !!updatedUser.phoneVerified,
        emailVerifiedAt: updatedUser.emailVerified,
        phoneVerifiedAt: updatedUser.phoneVerified,
        canVote: !!(updatedUser.emailVerified && updatedUser.phoneVerified),
        dateOfBirth: updatedUser.dateOfBirth,
        gender: updatedUser.gender,
        ethnicity: updatedUser.ethnicity,
      }
    });

  } catch (error) {
    console.error('Profile update error:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
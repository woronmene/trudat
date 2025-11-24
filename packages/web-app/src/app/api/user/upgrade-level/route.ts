import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { UserLevel } from '@prisma/client';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { newLevel } = await request.json();

    // Validate the new level
    if (!Object.values(UserLevel).includes(newLevel)) {
      return NextResponse.json(
        { error: 'Invalid user level' },
        { status: 400 }
      );
    }

    // Update the user's level
    const updatedUser = await prisma.user.update({
      where: { email: session.user.email },
      data: { userLevel: newLevel },
    });

    return NextResponse.json({
      success: true,
      userLevel: updatedUser.userLevel,
    });
  } catch (error) {
    console.error('Error upgrading user level:', error);
    return NextResponse.json(
      { error: 'Failed to upgrade user level' },
      { status: 500 }
    );
  }
} 
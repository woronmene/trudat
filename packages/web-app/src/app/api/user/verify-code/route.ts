import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { code, phoneNumber } = await req.json();
    if (!code || !phoneNumber) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find the verification code
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        code,
        phoneNumber,
        userId: session.user.id,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!verificationCode) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    // Update user verification status
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        phoneVerified: true,
        phoneNumber: phoneNumber
      }
    });

    // Delete the used verification code
    await prisma.verificationCode.delete({
      where: { id: verificationCode.id },
    });

    // Return updated user data
    return NextResponse.json({
      success: true,
      message: 'Phone number verified successfully',
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        phoneNumber: updatedUser.phoneNumber,
        emailVerified: !!updatedUser.emailVerified,
        phoneVerified: !!updatedUser.phoneVerified,
        emailVerifiedAt: updatedUser.emailVerified,
        phoneVerifiedAt: updatedUser.phoneVerified ? new Date() : null,
        canVote: !!(updatedUser.emailVerified && updatedUser.phoneVerified)
      }
    });
  } catch (error) {
    console.error('Error verifying code:', error);
    return NextResponse.json(
      { error: 'Failed to verify code' },
      { status: 500 }
    );
  }
} 
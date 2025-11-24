import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { phoneNumber, code } = await request.json();

    if (!phoneNumber || !code) {
      return NextResponse.json(
        { message: 'Phone number and verification code are required' },
        { status: 400 }
      );
    }

    // Find the verification code
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        phoneNumber,
        code,
        type: 'PHONE',
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!verificationCode) {
      return NextResponse.json(
        { message: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    // Update user's phone number and verification status
    await prisma.user.update({
      where: { email: session.user.email },
      data: {
        phoneNumber,
        phoneVerified: true,
      },
    });

    // Delete the used verification code
    await prisma.verificationCode.delete({
      where: { id: verificationCode.id },
    });

    return NextResponse.json(
      { message: 'Phone number verified successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Phone verification error:', error);
    return NextResponse.json(
      { message: 'Failed to verify phone number' },
      { status: 500 }
    );
  }
} 
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { generateVerificationCode } from '@/lib/utils';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { phoneNumber } = await req.json();
    if (!phoneNumber) {
      return NextResponse.json(
        { error: 'Phone number is required' },
        { status: 400 }
      );
    }

    // Check if phone number is already verified by another user
    const existingUser = await prisma.user.findFirst({
      where: {
        phoneNumber,
        email: {
          not: session.user.email
        }
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'This phone number is already verified by another user' },
        { status: 400 }
      );
    }

    // Generate a new verification code
    const code = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes from now

    // Save the verification code
    await prisma.verificationCode.create({
      data: {
        code,
        phoneNumber,
        expiresAt,
        user: {
          connect: {
            email: session.user.email
          }
        }
      }
    });

    // TODO: Integrate with SMS service to send the code
    // For now, we'll just return the code in the response
    return NextResponse.json({ 
      success: true,
      message: 'Verification code sent successfully',
      code // Remove this in production
    });
  } catch (error) {
    console.error('Error sending verification code:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
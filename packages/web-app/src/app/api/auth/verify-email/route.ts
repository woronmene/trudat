import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { message: 'Email is required' },
        { status: 400 }
      );
    }

    // Check if email is already registered
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'Email is already registered' },
        { status: 400 }
      );
    }

    // Generate verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store verification code in database
    await prisma.verificationCode.create({
      data: {
        email,
        code: verificationCode,
        type: 'EMAIL',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
      },
    });

    // Send verification email
    await sendVerificationEmail(email, verificationCode);

    return NextResponse.json(
      { message: 'Verification code sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { message: 'Failed to send verification code' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { email, code } = await request.json();

    if (!email || !code) {
      return NextResponse.json(
        { message: 'Email and verification code are required' },
        { status: 400 }
      );
    }

    // Find the verification code
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        email,
        code,
        type: 'EMAIL',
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

    // Update user's email verification status
    const updatedUser = await prisma.user.update({
      where: { email },
      data: {
        emailVerified: new Date(),
      },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        phoneVerified: true,
        phoneNumber: true,
        username: true,
        userLevel: true,
      },
    });

    // Create welcome notification if user doesn't already have one
    // const existingWelcome = await prisma.pollNotification.findFirst({
    //   where: {
    //     userId: updatedUser.id,
    //     type: 'WELCOME'
    //   }
    // });

    // if (!existingWelcome) {
    //   await prisma.pollNotification.create({
    //     data: {
    //       type: 'WELCOME',
    //       message: '🎉 Welcome to TruDat! Your email has been successfully verified. Complete your profile, verify your phone number, and start creating amazing polls to engage with your community!',
    //       userId: updatedUser.id,
    //       read: false,
    //       saved: false
    //     }
    //   });
    // }

    // Delete the used verification code
    await prisma.verificationCode.delete({
      where: { id: verificationCode.id },
    });

    return NextResponse.json({ 
      success: true,
      user: {
        ...updatedUser,
        emailVerified: !!updatedUser.emailVerified,
        phoneVerified: !!updatedUser.phoneVerified,
        emailVerifiedAt: updatedUser.emailVerified,
        phoneVerifiedAt: updatedUser.phoneVerified,
        canVote: !!(updatedUser.emailVerified && updatedUser.phoneVerified)
      }
    });
  } catch (error) {
    console.error('Email verification error:', error);
    return NextResponse.json(
      { message: 'Failed to verify email' },
      { status: 500 }
    );
  }
} 
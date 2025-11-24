import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { sendVerificationEmail } from '@/lib/email';
import { sendVerificationSMS } from '@/lib/sms';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      changeType, // 'email' or 'phone'
      newValue, // new email or phone number
      reason, // reason for change
      currentPassword // to verify user identity
    } = body;

    // Validate required fields
    if (!changeType || !newValue || !reason || !currentPassword) {
      return NextResponse.json(
        { error: 'All fields are required: changeType, newValue, reason, currentPassword' },
        { status: 400 }
      );
    }

    // Validate change type
    if (!['email', 'phone'].includes(changeType)) {
      return NextResponse.json(
        { error: 'changeType must be either "email" or "phone"' },
        { status: 400 }
      );
    }

    // Validate reason length
    if (reason.length < 10 || reason.length > 500) {
      return NextResponse.json(
        { error: 'Reason must be between 10 and 500 characters' },
        { status: 400 }
      );
    }

    // Get current user data
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        phoneNumber: true,
        emailVerified: true,
        phoneVerified: true,
        hashedPassword: true
      }
    });

    if (!currentUser) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Verify current password
    const { compare } = await import('bcryptjs');
    const isPasswordValid = await compare(currentPassword, currentUser.hashedPassword);
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Current password is incorrect' },
        { status: 400 }
      );
    }

    // Check if user has access to at least one verified method
    const hasVerifiedEmail = !!currentUser.emailVerified;
    const hasVerifiedPhone = !!currentUser.phoneVerified;

    if (!hasVerifiedEmail && !hasVerifiedPhone) {
      return NextResponse.json(
        { error: 'You must have at least one verified contact method to request changes' },
        { status: 400 }
      );
    }

    // Check if trying to change the only verified method
    if (changeType === 'email' && hasVerifiedEmail && !hasVerifiedPhone) {
      return NextResponse.json(
        { error: 'Cannot change email as it is your only verified contact method. Please verify your phone number first.' },
        { status: 400 }
      );
    }

    if (changeType === 'phone' && hasVerifiedPhone && !hasVerifiedEmail) {
      return NextResponse.json(
        { error: 'Cannot change phone as it is your only verified contact method. Please verify your email first.' },
        { status: 400 }
      );
    }

    // Check frequency restrictions (once per year per change type)
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const recentRequests = await prisma.reVerificationRequest.findMany({
      where: {
        userId: session.user.id,
        changeType,
        status: 'COMPLETED',
        completedAt: {
          gte: oneYearAgo
        }
      }
    });

    if (recentRequests.length > 0) {
      const lastRequest = recentRequests[0];
      const daysSinceLastChange = Math.floor((Date.now() - lastRequest.completedAt!.getTime()) / (1000 * 60 * 60 * 24));
      const daysRemaining = 365 - daysSinceLastChange;
      
      return NextResponse.json(
        { 
          error: `You can only change your ${changeType} once per year. Please contact support if you need to change it sooner.`,
          daysRemaining,
          lastChangeDate: lastRequest.completedAt
        },
        { status: 400 }
      );
    }

    // Validate new value format
    if (changeType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newValue)) {
        return NextResponse.json(
          { error: 'Invalid email format' },
          { status: 400 }
        );
      }
    } else if (changeType === 'phone') {
      const phoneRegex = /^\+[1-9]\d{1,14}$/;
      if (!phoneRegex.test(newValue)) {
        return NextResponse.json(
          { error: 'Invalid phone number format. Please use international format (e.g., +1234567890)' },
          { status: 400 }
        );
      }
    }

    // Check if new value is already taken
    const existingUser = await prisma.user.findFirst({
      where: {
        [changeType === 'email' ? 'email' : 'phoneNumber']: newValue,
        id: { not: session.user.id }
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: `${changeType === 'email' ? 'Email' : 'Phone number'} is already registered by another user` },
        { status: 400 }
      );
    }

    // Create re-verification request
    const reVerificationRequest = await prisma.reVerificationRequest.create({
      data: {
        userId: session.user.id,
        changeType,
        oldValue: changeType === 'email' ? currentUser.email : currentUser.phoneNumber,
        newValue,
        reason,
        status: 'PENDING',
        requestedAt: new Date()
      }
    });

    // Send verification code to new contact method
    let verificationCode: string;
    
    if (changeType === 'email') {
      verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store verification code
      await prisma.verificationCode.create({
        data: {
          email: newValue,
          code: verificationCode,
          type: 'RE_VERIFICATION_EMAIL',
          expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
          reVerificationRequestId: reVerificationRequest.id
        }
      });

      // Send verification email
      await sendVerificationEmail(newValue, verificationCode);
    } else {
      verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
      
      // Store verification code
      await prisma.verificationCode.create({
        data: {
          phoneNumber: newValue,
          code: verificationCode,
          type: 'RE_VERIFICATION_PHONE',
          expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
          reVerificationRequestId: reVerificationRequest.id
        }
      });

      // Send verification SMS
      await sendVerificationSMS(newValue, verificationCode);
    }

    return NextResponse.json({
      success: true,
      message: `Verification code sent to your new ${changeType}`,
      requestId: reVerificationRequest.id
    });

  } catch (error) {
    console.error('Error creating re-verification request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      requestId,
      code
    } = body;

    if (!requestId || !code) {
      return NextResponse.json(
        { error: 'Request ID and verification code are required' },
        { status: 400 }
      );
    }

    // Find the re-verification request
    const reVerificationRequest = await prisma.reVerificationRequest.findFirst({
      where: {
        id: requestId,
        userId: session.user.id,
        status: 'PENDING'
      }
    });

    if (!reVerificationRequest) {
      return NextResponse.json(
        { error: 'Invalid or expired re-verification request' },
        { status: 400 }
      );
    }

    // Find the verification code
    const verificationCode = await prisma.verificationCode.findFirst({
      where: {
        reVerificationRequestId: requestId,
        code,
        type: reVerificationRequest.changeType === 'email' ? 'RE_VERIFICATION_EMAIL' : 'RE_VERIFICATION_PHONE',
        expiresAt: {
          gt: new Date()
        }
      }
    });

    if (!verificationCode) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    // Update user's contact method and verification status
    const updateData: any = {};
    if (reVerificationRequest.changeType === 'email') {
      updateData.email = reVerificationRequest.newValue;
      updateData.emailVerified = new Date();
    } else {
      updateData.phoneNumber = reVerificationRequest.newValue;
      updateData.phoneVerified = new Date();
    }

    await prisma.$transaction(async (tx) => {
      // Update user
      await tx.user.update({
        where: { id: session.user.id },
        data: updateData
      });

      // Update re-verification request status
      await tx.reVerificationRequest.update({
        where: { id: requestId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date()
        }
      });

      // Delete verification code
      await tx.verificationCode.delete({
        where: { id: verificationCode.id }
      });
    });

    return NextResponse.json({
      success: true,
      message: `${reVerificationRequest.changeType === 'email' ? 'Email' : 'Phone number'} updated successfully`
    });

  } catch (error) {
    console.error('Error completing re-verification:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get user's re-verification history
    const requests = await prisma.reVerificationRequest.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        requestedAt: 'desc'
      },
      select: {
        id: true,
        changeType: true,
        oldValue: true,
        newValue: true,
        reason: true,
        status: true,
        requestedAt: true,
        completedAt: true
      }
    });

    return NextResponse.json({
      success: true,
      requests
    });

  } catch (error) {
    console.error('Error fetching re-verification history:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
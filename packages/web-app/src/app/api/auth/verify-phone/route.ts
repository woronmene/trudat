import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendVerificationSMS } from '@/lib/sms';

export async function POST(request: Request) {
  try {
    // Add rate limiting for phone verification
    const clientIP = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
    if (!clientIP) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    
    const { phoneNumber } = await request.json();

    if (!phoneNumber) {
      return NextResponse.json(
        { message: 'Phone number is required' },
        { status: 400 }
      );
    }

    // Validate phone number format
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      return NextResponse.json(
        { message: 'Invalid phone number format. Please use international format (e.g., +1234567890)' },
        { status: 400 }
      );
    }

    // Check if phone number is already registered
    const existingUser = await prisma.user.findFirst({
      where: { phoneNumber },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: 'Phone number is already registered' },
        { status: 400 }
      );
    }

    // Generate verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store verification code in database
    await prisma.verificationCode.create({
      data: {
        phoneNumber,
        code: verificationCode,
        type: 'PHONE',
        expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes
      },
    });

    // Send verification SMS
    await sendVerificationSMS(phoneNumber, verificationCode);

    return NextResponse.json(
      { message: 'Verification code sent successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Phone verification error:', error);
    return NextResponse.json(
      { message: 'Failed to send verification code' },
      { status: 500 }
    );
  }
} 
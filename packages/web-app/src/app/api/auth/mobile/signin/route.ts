import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SessionManager } from '@/lib/session-manager';

const prisma = new PrismaClient();

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Get session info from request
    const sessionInfo = SessionManager.getSessionInfo(request);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user || !user.hashedPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.hashedPassword);
    if (!isValidPassword) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // Check if user can create a new mobile session
    const canCreateSession = await SessionManager.canCreateSession(user.id, 'mobile');
    if (!canCreateSession) {
      return NextResponse.json(
        { 
          error: 'You are already logged in on another mobile device. Please log out from the other device first.',
          code: 'MOBILE_SESSION_EXISTS'
        },
        { status: 409 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        platform: 'mobile',
        deviceId: sessionInfo.deviceId
      },
      process.env.JWT_SECRET || 'fallback-secret',
      { expiresIn: '30d' }
    );

    // Create session in database
    const expires = new Date();
    expires.setDate(expires.getDate() + 30); // 30 days

    await SessionManager.createSession(
      user.id,
      token,
      expires,
      sessionInfo
    );

    // Update user's last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    // Return user data and token
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        userLevel: user.userLevel,
        emailVerified: !!user.emailVerified,
        phoneVerified: !!user.phoneVerified,
        emailVerifiedAt: user.emailVerified,
        phoneVerifiedAt: user.phoneVerified,
        canVote: !!(user.emailVerified && user.phoneVerified)
      },
      accessToken: token,
      expiresAt: expires.toISOString()
    });

  } catch (error) {
    console.error('Mobile signin error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

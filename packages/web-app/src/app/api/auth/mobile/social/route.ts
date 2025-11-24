import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';
import { SessionManager } from '@/lib/session-manager';
// import { OAuth2Client } from 'google-auth-library';

const prisma = new PrismaClient();

// Google OAuth2 client for token verification
// const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

interface SocialAuthRequest {
  provider: 'google' | 'apple';
  token: string;
  email?: string;
  name?: string;
  phoneNumber?: string;
}

export async function POST(request: NextRequest) {
  try {
    const { provider, token, email, name, phoneNumber }: SocialAuthRequest = await request.json();

    if (!provider || !token) {
      return NextResponse.json(
        { error: 'Provider and token are required' },
        { status: 400 }
      );
    }

    // Get session info from request
    const sessionInfo = SessionManager.getSessionInfo(request);

    let verifiedUser: {
      email: string;
      name: string;
      emailVerified: boolean;
    };

    // Verify the social token based on provider
    if (provider === 'google') {
      verifiedUser = await verifyGoogleToken(token);
    } else if (provider === 'apple') {
      verifiedUser = await verifyAppleToken(token);
    } else {
      return NextResponse.json(
        { error: 'Unsupported provider' },
        { status: 400 }
      );
    }

    // Check if user already exists
    let user = await prisma.user.findUnique({
      where: { email: verifiedUser.email }
    });

    if (user) {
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
    } else {
      // Create new user from social auth
      // Generate username from email (before @)
      const baseUsername = verifiedUser.email.split('@')[0];
      let username = baseUsername;
      let counter = 1;

      // Ensure username is unique
      while (await prisma.user.findUnique({ where: { username } })) {
        username = `${baseUsername}${counter}`;
        counter++;
      }

      user = await prisma.user.create({
        data: {
          email: verifiedUser.email,
          username,
          name: verifiedUser.name,
          emailVerified: verifiedUser.emailVerified ? new Date() : null,
          phoneNumber: phoneNumber || null,
          userLevel: 'BRONZE', // Default to bronze level
          // Social auth users start with email verified if provider confirms it
          // Phone verification will be required separately for voting
        }
      });
    }

    // Generate JWT token for mobile
    const mobileToken = jwt.sign(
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
      mobileToken,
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
        name: user.name,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        userLevel: user.userLevel,
        emailVerified: !!user.emailVerified,
        phoneVerified: !!user.phoneVerified,
        emailVerifiedAt: user.emailVerified,
        phoneVerifiedAt: user.phoneVerified,
        canVote: !!(user.emailVerified && user.phoneVerified),
        // Social auth specific info
        needsPhoneVerification: !user.phoneVerified,
        needsDemographics: !user.dateOfBirth || !user.gender
      },
      accessToken: mobileToken,
      expiresAt: expires.toISOString()
    });

  } catch (error) {
    console.error('Mobile social auth error:', error);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500 }
    );
  }
}

async function verifyGoogleToken(token: string) {
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload) {
      throw new Error('Invalid Google token');
    }

    return {
      email: payload.email!,
      name: payload.name || payload.email!.split('@')[0],
      emailVerified: payload.email_verified || false
    };
  } catch (error) {
    console.error('Google token verification failed:', error);
    throw new Error('Invalid Google token');
  }
}

async function verifyAppleToken(token: string) {
  // Note: Apple Sign-In verification is more complex and requires
  // additional setup with Apple's servers. For now, we'll implement
  // a basic structure that can be enhanced in production.
  
  // In production, you would:
  // 1. Verify the JWT signature with Apple's public keys
  // 2. Check the token expiration
  // 3. Validate the audience and issuer
  
  try {
    // For development/testing, we'll accept the token if it contains expected data
    // In production, implement proper Apple JWT verification
    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    
    if (!decoded.email) {
      throw new Error('Invalid Apple token');
    }

    return {
      email: decoded.email,
      name: decoded.name || decoded.email.split('@')[0],
      emailVerified: true // Apple Sign-In emails are pre-verified
    };
  } catch (error) {
    console.error('Apple token verification failed:', error);
    throw new Error('Invalid Apple token');
  }
}

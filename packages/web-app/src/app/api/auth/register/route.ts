import { NextResponse } from 'next/server';
import { hash } from 'bcryptjs';
import prisma from '@/lib/prisma';
import { UserLevel } from '@prisma/client';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request: Request) {
  try {
    // Add rate limiting for registration
    const clientIP = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip');
    if (!clientIP) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    
    // Check rate limit (implement proper rate limiting in production)
    // For now, just add basic validation
    
    const body = await request.json();
    const {
      username,
      email,
      phoneNumber,
      password,
      firstName,
      lastName,
      categories
    } = body;

    // Validate categories - users must select exactly 3 categories
    if (!categories || !Array.isArray(categories) || categories.length !== 3) {
      return NextResponse.json(
        { error: 'Please select exactly 3 categories' },
        { status: 400 }
      );
    }

    // Validate that all category IDs exist
    const existingCategories = await prisma.category.findMany({
      where: {
        id: { in: categories }
      }
    });

    if (existingCategories.length !== 3) {
      return NextResponse.json(
        { error: 'One or more selected categories do not exist' },
        { status: 400 }
      );
    }

    // Check if username is reserved
    if (username.trim().toLowerCase() === 'anonymous') {
      return NextResponse.json(
        { error: 'The username "Anonymous" is reserved and cannot be used' },
        { status: 400 }
      );
    }

    // Check if user already exists (username, email, phone must be unique)
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username },
          ...(phoneNumber ? [{ phoneNumber }] : [])
        ]
      }
    });

    if (existingUser) {
      let errorMessage = 'User already exists';
      if (existingUser.email === email) {
        errorMessage = 'Email already registered';
      } else if (existingUser.username === username) {
        errorMessage = 'Username already taken';
      } else if (phoneNumber && existingUser.phoneNumber === phoneNumber) {
        errorMessage = 'Phone number already registered';
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await hash(password, 12);

    // Create user with email verification required
    const user = await prisma.user.create({
      data: {
        username,
        email,
        phoneNumber,
        firstName,
        lastName,
        hashedPassword,
        userLevel: UserLevel.bronze,
        emailVerified: null, // Must be verified before registration completes
        phoneVerified: null, // Will be verified later
        createdAt: new Date(),
        updatedAt: new Date(),
        dateOfBirth: null, // Removed dateOfBirth
        gender: null, // Removed gender
        preferredCategories: {
          create: categories.map((categoryId: string) => ({
            categoryId
          }))
        }
      }
    });

    // Fetch categories separately
    const userCategories = await prisma.category.findMany({
      where: {
        id: {
          in: categories
        }
      },
      select: {
        id: true,
        name: true
      }
    });

    // Send email verification
    try {
      await sendVerificationEmail(user.email, user.id);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Don't fail registration, but log the error
    }

    return NextResponse.json({
      success: true,
      message: 'Registration successful. Please check your email to verify your account.',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        phoneNumber: user.phoneNumber,
        userLevel: user.userLevel,
        emailVerified: user.emailVerified,
        phoneVerified: user.phoneVerified,
        categories: userCategories.map(pc => ({
          id: pc.id,
          name: pc.name
        }))
      }
    });
  } catch (error) {
    console.error('Error during registration:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    // Get the user from the database
    const user = await prisma.user.findUnique({
      where: { email },
      select: { phoneNumber: true }
    });

    // If user doesn't exist or doesn't have a phone number, they need verification
    const needsPhoneVerification = !user || !user.phoneNumber;

    return NextResponse.json({ needsPhoneVerification });
  } catch (error) {
    console.error('Error checking user:', error);
    return NextResponse.json(
      { error: 'Failed to check user status' },
      { status: 500 }
    );
  }
} 
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { sendWhatsAppMessage, sendSMS } from '@/lib/messaging';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { phoneNumber, method } = await req.json();
    if (!phoneNumber || !method) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (!['whatsapp', 'sms'].includes(method)) {
      return NextResponse.json({ error: 'Invalid verification method' }, { status: 400 });
    }

    // Generate a 6-digit verification code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Store the verification code
    await prisma.verificationCode.create({
      data: {
        code,
        phoneNumber,
        email: session.user.email,
        method,
        expiresAt,
        verified: false,
      },
    });

    // Send the verification code
    const message = `Your trudat verification code is: ${code}. This code will expire in 10 minutes.`;
    
    if (method === 'whatsapp') {
      await sendWhatsAppMessage(phoneNumber, message);
    } else {
      await sendSMS(phoneNumber, message);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending verification code:', error);
    return NextResponse.json(
      { error: 'Failed to send verification code' },
      { status: 500 }
    );
  }
} 
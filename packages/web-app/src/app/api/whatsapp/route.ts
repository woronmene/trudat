import { NextResponse } from 'next/server';
import twilio from 'twilio';

// Initialize Twilio client
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// In-memory store for verification codes (replace with database in production)
const verificationCodes = new Map<string, { code: string; timestamp: number }>();

// Generate a random 6-digit code
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  try {
    const { phoneNumber } = await request.json();

    // Validate phone number format
    if (!phoneNumber || !/^\+[1-9]\d{1,14}$/.test(phoneNumber)) {
      return NextResponse.json(
        { error: 'Please enter a valid international phone number (e.g., +1234567890)' },
        { status: 400 }
      );
    }

    // Generate verification code
    const code = generateVerificationCode();

    // Store the code with timestamp
    verificationCodes.set(phoneNumber, {
      code,
      timestamp: Date.now(),
    });

    // Send WhatsApp message using Twilio
    await client.messages.create({
      body: `Your trudat verification code is: ${code}. This code will expire in 10 minutes.`,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${phoneNumber}`,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('WhatsApp API error:', error);
    return NextResponse.json(
      { error: 'Failed to send verification code' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const { phoneNumber, code } = await request.json();

    // Validate input
    if (!phoneNumber || !code) {
      return NextResponse.json(
        { error: 'Phone number and verification code are required' },
        { status: 400 }
      );
    }

    // Get stored verification data
    const storedData = verificationCodes.get(phoneNumber);

    if (!storedData) {
      return NextResponse.json(
        { error: 'No verification code found for this phone number' },
        { status: 400 }
      );
    }

    // Check if code has expired (10 minutes)
    if (Date.now() - storedData.timestamp > 10 * 60 * 1000) {
      verificationCodes.delete(phoneNumber);
      return NextResponse.json(
        { error: 'Verification code has expired' },
        { status: 400 }
      );
    }

    // Verify code
    if (storedData.code !== code) {
      return NextResponse.json(
        { error: 'Invalid verification code' },
        { status: 400 }
      );
    }

    // Clear the used code
    verificationCodes.delete(phoneNumber);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('WhatsApp verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify code' },
      { status: 500 }
    );
  }
} 
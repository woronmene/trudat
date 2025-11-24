import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

export async function sendVerificationSMS(phoneNumber: string, code: string) {
  try {
    await client.messages.create({
      body: `Your TruDat verification code is: ${code}. This code will expire in 30 minutes.`,
      to: phoneNumber,
      from: process.env.TWILIO_PHONE_NUMBER,
    });
  } catch (error) {
    console.error('Failed to send SMS:', error);
    throw new Error('Failed to send verification SMS');
  }
} 
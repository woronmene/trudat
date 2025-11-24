import twilio from 'twilio';

// Initialize Twilio client
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

/**
 * Sends a WhatsApp message using Twilio
 * @param to - Recipient's phone number (with country code, e.g., +1234567890)
 * @param message - Message content to send
 * @returns Message details or null if sending fails
 */
export async function sendWhatsAppMessage(to: string, message: string) {
  try {
    const result = await client.messages.create({
      body: message,
      from: `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER}`,
      to: `whatsapp:${to}`,
    });
    return result;
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    return null;
  }
}

/**
 * Sends an SMS using Twilio
 * @param to - Recipient's phone number (with country code, e.g., +1234567890)
 * @param message - Message content to send
 * @returns Message details or null if sending fails
 */
export async function sendSMS(to: string, message: string) {
  try {
    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to,
    });
    return result;
  } catch (error) {
    console.error('Error sending SMS:', error);
    return null;
  }
} 
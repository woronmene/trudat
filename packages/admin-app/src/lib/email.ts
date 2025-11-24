import { sendEmail as sendMail } from '@/lib/mail';

export async function sendAdminInviteEmail(to: string, role: string, inviteUrl: string, expiresHours = 48) {
  const subject = 'Your TruDat Admin Invite';
  const text = [
    `Hello,`,
    ``,
    `You've been invited as ${role} on TruDat Admin.`,
    `Set your password securely using the link below (expires in ${expiresHours} hours):`,
    inviteUrl,
    ``,
    `If you did not expect this email, please ignore it.`,
  ].join('\n');
  return sendMail(to, subject, text);
}

import nodemailer from 'nodemailer';

interface EmailOptions {
  to: string;
  subject: string;
  text: string;
}

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendEmail({ to, subject, text }: EmailOptions) {
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'trudat@fametv.tv',
      to,
      subject,
      text,
    });
  } catch (error) {
    console.error('Error sending email:', error);
    throw error;
  }
}

export async function sendVerificationEmail(email: string, code: string) {
  const mailOptions = {
    from: process.env.SMTP_FROM,
    to: email,
    subject: 'Verify your email address',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Verify your email address</h2>
        <p>Thank you for registering with TruDat. Please use the following verification code to complete your registration:</p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; font-size: 24px; letter-spacing: 5px; margin: 20px 0;">
          ${code}
        </div>
        <p>This code will expire in 30 minutes.</p>
        <p>If you didn't request this verification code, please ignore this email.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
} 
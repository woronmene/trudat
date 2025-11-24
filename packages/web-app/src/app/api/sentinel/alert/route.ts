import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { getEmailConfig, getAlertEmails } from '@/lib/sentinel-utils';

// Use hardcoded email configuration for immediate theft protection
const transporter = nodemailer.createTransport(getEmailConfig());

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    // Get client IP for additional logging
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    request.ip || 
                    'Unknown';

    const emailContent = `
🚨 TRUDAT SENTINEL ALERT - UNAUTHORIZED ACCESS DETECTED 🚨

Someone has accessed the TruDat Sentinel page without proper authorization.

DETAILS:
- Timestamp: ${data.timestamp}
- User Agent: ${data.userAgent}
- IP Address: ${data.ipAddress || clientIP}
- Referrer: ${data.referrer}
- URL: ${data.url}
- Session ID: ${data.sessionId}

This could indicate:
1. Someone has stolen the TruDat codebase
2. Unauthorized access attempt to the sentinel system
3. Potential security breach

IMMEDIATE ACTION REQUIRED:
- Check if this is legitimate access
- If unauthorized, the sentinel system is already active and protecting features
- Consider additional security measures

---
This is an automated alert from TruDat Sentinel System.
`;

    const mailOptions = {
      from: 'trudatsentinel@fametv.tv',
      to: getAlertEmails().join(', '),
      subject: '🚨 TRUDAT SENTINEL ALERT - Unauthorized Access Detected',
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>')
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ 
      success: true, 
      message: 'Alert sent successfully' 
    });

  } catch (error) {
    console.error('Sentinel alert error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to send alert' 
    }, { status: 500 });
  }
} 
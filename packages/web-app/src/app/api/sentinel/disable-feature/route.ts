import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { 
  isFeatureDisabled, 
  disableFeature, 
  enableFeature, 
  getDisabledFeatures,
  checkSentinelAuth,
  getEmailConfig,
  getAlertEmails
} from '@/lib/sentinel-utils';

// Use hardcoded email configuration for immediate theft protection
const transporter = nodemailer.createTransport(getEmailConfig());

export async function GET(request: NextRequest) {
  // Check authorization header or query parameter
  const authHeader = request.headers.get('authorization');
  const urlParams = new URLSearchParams(request.nextUrl.search);
  const authToken = authHeader?.replace('Bearer ', '') || urlParams.get('auth');
  
  if (!checkSentinelAuth(authToken)) {
    return NextResponse.json({ 
      success: false, 
      error: 'Unauthorized access' 
    }, { status: 401 });
  }

  return NextResponse.json({
    success: true,
    disabledFeatures: getDisabledFeatures()
  });
}

export async function POST(request: NextRequest) {
  // Check authorization header or query parameter
  const authHeader = request.headers.get('authorization');
  const urlParams = new URLSearchParams(request.nextUrl.search);
  const authToken = authHeader?.replace('Bearer ', '') || urlParams.get('auth');
  
  if (!checkSentinelAuth(authToken)) {
    return NextResponse.json({ 
      success: false, 
      error: 'Unauthorized access' 
    }, { status: 401 });
  }

  try {
    const { feature, action = 'disable' } = await request.json();
    
    if (!feature) {
      return NextResponse.json({ 
        success: false, 
        error: 'Feature name is required' 
      }, { status: 400 });
    }

    // Handle enable/disable action
    if (action === 'enable') {
      enableFeature(feature);
    } else {
      // Default action is disable
      disableFeature(feature);
    }

    // Get client IP for logging
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    request.ip || 
                    'Unknown';

    // Send notification email using hardcoded configuration
    const emailContent = `
🔒 TRUDAT SENTINEL ACTION TAKEN 🔒

Feature ${action === 'enable' ? 'enabled' : 'disabled'} via Sentinel Control Panel.

DETAILS:
- Feature: ${feature}
- Action: ${action === 'enable' ? 'Enabled' : 'Disabled'}
- Timestamp: ${new Date().toLocaleString()}
- IP Address: ${clientIP}

CURRENT DISABLED FEATURES:
${getDisabledFeatures().join(', ')}

---
This is an automated notification from TruDat Sentinel System.
`;

    const mailOptions = {
      from: 'trudatsentinel@fametv.tv',
      to: getAlertEmails().join(', '),
      subject: `🔒 TRUDAT SENTINEL - Feature "${feature}" ${action === 'enable' ? 'Enabled' : 'Disabled'}`,
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>')
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ 
      success: true, 
      message: `Feature "${feature}" ${action === 'enable' ? 'enabled' : 'disabled'} successfully`,
      disabledFeatures: getDisabledFeatures()
    });

  } catch (error) {
    console.error('Sentinel disable feature error:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to disable feature' 
    }, { status: 500 });
  }
} 
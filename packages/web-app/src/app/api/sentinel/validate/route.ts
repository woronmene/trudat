import { NextRequest, NextResponse } from 'next/server';

// SENTINEL MODE: Set to false to disable sentinel functionality during development
const SENTINEL_ENABLED = true;

export async function POST(request: NextRequest) {
  if (!SENTINEL_ENABLED) {
    return NextResponse.json({ authorized: false, message: 'Sentinel disabled' });
  }

  try {
    const { authToken } = await request.json();
    
    // Get real IP address
    const clientIP = request.headers.get('x-forwarded-for') || 
                    request.headers.get('x-real-ip') || 
                    request.ip || 
                    'Unknown';

    // Simple authorization check
    const expectedToken = 'trudat_sentinel_2025_' + new Date().getFullYear();
    
    if (authToken === expectedToken) {
      return NextResponse.json({ 
        authorized: true, 
        message: 'Access granted',
        ip: clientIP
      });
    } else {
      // Log unauthorized access attempt
      console.log('🚨 Unauthorized sentinel access attempt:', {
        ip: clientIP,
        userAgent: request.headers.get('user-agent'),
        timestamp: new Date().toISOString()
      });

      return NextResponse.json({ 
        authorized: false, 
        message: 'Access denied',
        ip: clientIP
      });
    }

  } catch (error) {
    console.error('Sentinel validation error:', error);
    return NextResponse.json({ 
      authorized: false, 
      error: 'Validation failed' 
    }, { status: 500 });
  }
} 
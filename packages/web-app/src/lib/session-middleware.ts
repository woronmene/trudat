import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { SessionManager } from './session-manager';

export async function validateSession(request: NextRequest): Promise<NextResponse | null> {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null; // No token provided
    }

    const token = authHeader.substring(7);
    
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret') as any;
    
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // Update session activity
    await SessionManager.updateSessionActivity(token);

    // Add user info to request headers for downstream use
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set('x-user-id', decoded.userId);
    requestHeaders.set('x-user-email', decoded.email);
    requestHeaders.set('x-platform', decoded.platform);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });

  } catch (error) {
    console.error('Session validation error:', error);
    return NextResponse.json(
      { error: 'Invalid or expired token' },
      { status: 401 }
    );
  }
}

export function requireAuth(handler: Function) {
  return async (request: NextRequest) => {
    const validationResult = await validateSession(request);
    
    if (validationResult instanceof NextResponse && validationResult.status !== 200) {
      return validationResult; // Return error response
    }
    
    return handler(request);
  };
}

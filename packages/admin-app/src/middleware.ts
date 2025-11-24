import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || 'fallback-secret-key'
);

/**
 * Admin app middleware for authentication and authorization
 * Production-ready version with proper security
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for public routes and auth routes
  if (
    pathname === '/' ||
    pathname.startsWith('/api/admin/auth/') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/trudat-logo') ||
    pathname.startsWith('/api/test-')
  ) {
    return NextResponse.next();
  }

  // Check authentication for protected routes
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin/')) {
    const token = request.cookies.get('admin-session')?.value;

    if (!token) {
      // No token, redirect to login
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Authentication required' },
          { status: 401 }
        );
      }
      return NextResponse.redirect(new URL('/', request.url));
    }

    try {
      // Verify JWT token
      const { payload } = await jwtVerify(token, JWT_SECRET);
      
      if (payload.type !== 'admin') {
        // Invalid token type
        if (pathname.startsWith('/api/')) {
          return NextResponse.json(
            { error: 'Invalid session' },
            { status: 401 }
          );
        }
        return NextResponse.redirect(new URL('/', request.url));
      }

      // Token is valid, allow request to proceed
      return NextResponse.next();
    } catch (error) {
      // Token verification failed
      if (pathname.startsWith('/api/')) {
        return NextResponse.json(
          { error: 'Invalid session' },
          { status: 401 }
        );
      }
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/admin/:path*',
  ],
};
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define public paths that don't require authentication
const PUBLIC_PATHS = [
  '/api/public',
  '/_next',
  '/public',
  '/favicon.ico',
  '/auth/signin',
  '/auth/signup',
  '/auth/error',
  '/auth/verify',
  '/auth/reset-password',
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the current path is public
  const isPublicPath = PUBLIC_PATHS.some(path => pathname.startsWith(path));
  if (isPublicPath) {
    return NextResponse.next();
  }

  // For all other paths, just continue
  return NextResponse.next();
}

// Configure middleware to run on specific paths
export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - Static files (_next/static, _next/image, favicon.ico)
     * - Public API routes that don't need auth
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}; 
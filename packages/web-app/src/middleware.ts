import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip maintenance check for API routes, admin routes, and static files
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/favicon.ico')
  ) {
    return NextResponse.next();
  }

  try {
    // Check maintenance mode status from admin app
    const maintenanceResponse = await fetch(
      `${process.env.ADMIN_APP_URL || 'http://localhost:3000'}/api/public/maintenance-status`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add timeout to prevent hanging
        signal: AbortSignal.timeout(3000)
      }
    );

    if (maintenanceResponse.ok) {
      const { isMaintenanceMode } = await maintenanceResponse.json();
      const isActive = isMaintenanceMode;
      
      if (isActive) {
        // If maintenance mode is active, redirect all non-admin routes to maintenance page
        if (pathname !== '/maintenance') {
          return NextResponse.redirect(new URL('/maintenance', request.url));
        }
        // Allow access to maintenance page when maintenance mode is active
        return NextResponse.next();
      } else {
        // If maintenance mode is NOT active, block access to maintenance page
        if (pathname === '/maintenance') {
          return NextResponse.redirect(new URL('/', request.url));
        }
      }
    }
  } catch (error) {
    // If we can't check maintenance mode, continue normally
    // This is expected during maintenance mode - not an error
    console.log('Maintenance mode check unavailable, continuing normally');
    
    // Block access to maintenance page if we can't check status
    if (pathname === '/maintenance') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
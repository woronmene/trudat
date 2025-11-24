import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

/**
 * Safe Authentication Middleware
 * Can be gradually enabled without breaking the platform
 */

export interface AuthConfig {
  enabled: boolean;
  strictMode: boolean;
  protectedRoutes: string[];
  publicRoutes: string[];
  adminRoutes: string[];
  warningMode: boolean; // Log warnings instead of blocking
}

export const getAuthConfig = (): AuthConfig => {
  const isProduction = process.env.NODE_ENV === 'production';
  
  return {
    enabled: process.env.AUTH_MIDDLEWARE_ENABLED === 'true',
    strictMode: process.env.AUTH_STRICT_MODE === 'true' || isProduction,
    protectedRoutes: process.env.PROTECTED_ROUTES?.split(',') || [
      '/admin',
      '/api/admin',
      '/api/polls/create',
      '/api/polls/update',
      '/api/polls/delete',
      '/api/user',
      '/api/settings'
    ],
    publicRoutes: process.env.PUBLIC_ROUTES?.split(',') || [
      '/api/public',
      '/api/polls/[pollNumber]',
      '/api/analytics/public',
      '/share',
      '/embed'
    ],
    adminRoutes: process.env.ADMIN_ROUTES?.split(',') || [
      '/admin'
    ],
    warningMode: process.env.AUTH_WARNING_MODE === 'true' || !isProduction
  };
};

export function isProtectedRoute(pathname: string, config: AuthConfig): boolean {
  // Check if route is explicitly public
  const isPublic = config.publicRoutes.some(route => {
    if (route.includes('[') && route.includes(']')) {
      // Handle dynamic routes like /api/polls/[pollNumber]
      const pattern = route.replace(/\[.*?\]/g, '[^/]+');
      return new RegExp(`^${pattern}$`).test(pathname);
    }
    return pathname.startsWith(route);
  });
  
  if (isPublic) return false;
  
  // Check if route is protected
  return config.protectedRoutes.some(route => {
    if (route.includes('[') && route.includes(']')) {
      const pattern = route.replace(/\[.*?\]/g, '[^/]+');
      return new RegExp(`^${pattern}$`).test(pathname);
    }
    return pathname.startsWith(route);
  });
}

export function isAdminRoute(pathname: string, config: AuthConfig): boolean {
  return config.adminRoutes.some(route => pathname.startsWith(route));
}

export async function safeAuthMiddleware(request: NextRequest): Promise<NextResponse | null> {
  const config = getAuthConfig();
  
  // Skip if authentication is disabled
  if (!config.enabled) {
    return null;
  }
  
  const pathname = request.nextUrl.pathname;
  
  // Check if route needs authentication
  if (!isProtectedRoute(pathname, config)) {
    return null; // No authentication required
  }
  
  try {
    // Get authentication token
    const token = await getToken({ req: request });
    
    if (!token) {
      // No token found
      if (config.warningMode) {
        console.warn(`⚠️  Unauthenticated access attempt to: ${pathname}`);
        return null; // Allow access but log warning
      }
      
      if (config.strictMode) {
        // Return 401 for API routes, redirect for pages
        if (pathname.startsWith('/api/')) {
          return new NextResponse('Unauthorized', { status: 401 });
        } else {
          return NextResponse.redirect(new URL('/login', request.url));
        }
      }
      
      return null; // Allow access in non-strict mode
    }
    
    // Token found - check admin routes
    if (isAdminRoute(pathname, config)) {
      const userRole = token.role?.name;
      if (!userRole || !['admin', 'OwnerAdmin', 'SuperAdmin'].includes(userRole)) {
        if (config.warningMode) {
          console.warn(`⚠️  Unauthorized admin access attempt: ${pathname} by role: ${userRole}`);
          return null;
        }
        
        if (config.strictMode) {
          return new NextResponse('Forbidden', { status: 403 });
        }
      }
    }
    
    // Authentication successful
    if (config.warningMode) {
    }
    
    return null; // Allow access
    
  } catch (error) {
    console.warn('Authentication middleware error:', error);
    
    if (config.warningMode) {
      return null; // Allow access on error in warning mode
    }
    
    if (config.strictMode) {
      return new NextResponse('Authentication Error', { status: 500 });
    }
    
    return null; // Allow access in non-strict mode
  }
}

/**
 * Safe middleware wrapper that won't break the application
 */
export function withSafeAuth(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    try {
      const authResult = await safeAuthMiddleware(request);
      if (authResult) {
        return authResult; // Authentication failed/redirected
      }
      
      return await handler(request);
    } catch (error) {
      console.warn('Safe auth middleware error:', error);
      // Always return a response, don't break the app
      return NextResponse.next();
    }
  };
}

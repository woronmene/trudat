import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  const res = NextResponse.redirect(new URL('/', request.url));

  // Collect any existing next-auth cookies dynamically
  const reqCookies = cookies();
  const names = new Set<string>([
    // Default NextAuth names
    'next-auth.session-token',
    '__Secure-next-auth.session-token',
    'next-auth.csrf-token',
    'next-auth.callback-url',
    '__Secure-next-auth.callback-url',
    'next-auth.state',
    // Admin-scoped cookie names
    'admin-next-auth.session-token',
    'admin-next-auth.csrf-token',
    'admin-next-auth.callback-url',
    'admin-next-auth.state',
  ]);

  // Get all cookie names from the request
  const cookieHeader = request.headers.get('cookie');
  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const name = cookie.split('=')[0]?.trim();
      if (name && name.includes('next-auth')) {
        names.add(name);
      }
    });
  }

  // Expire cookies on the response
  names.forEach((name) => {
    res.cookies.set({ name, value: '', expires: new Date(0), httpOnly: true, path: '/', sameSite: 'lax' });
  });

  return res;
}



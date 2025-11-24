import { NextRequest, NextResponse } from 'next/server';
import { authenticateAdmin, setAdminSession } from '@/lib/admin-auth';

/**
 * Admin login endpoint
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const result = await authenticateAdmin(email, password);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Authentication failed' },
        { status: 401 }
      );
    }

    // Set session cookie
    await setAdminSession(result.admin!);

    return NextResponse.json({
      success: true,
      admin: {
        id: result.admin!.id,
        email: result.admin!.email,
        displayName: result.admin!.displayName,
        role: result.admin!.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

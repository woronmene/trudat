import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';

export async function GET(request: NextRequest) {
  try {
    const { allowed } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
    if (!allowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Poll reactivation requests feature not yet implemented
    // Return empty array for now
    return NextResponse.json({ requests: [] });
  } catch (error) {
    console.error('Error fetching poll reactivation requests:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const { allowed } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
    if (!allowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Poll reactivation requests feature not yet implemented
    return NextResponse.json({ 
      error: 'Poll reactivation requests feature not yet implemented'
    }, { status: 501 });
  } catch (error) {
    console.error('Error processing poll reactivation request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

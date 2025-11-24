import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { autoDeactivateExcessPolls } from '@/lib/subscription-proration';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { newTier } = await req.json();

    if (!newTier) {
      return NextResponse.json({ error: 'New tier is required' }, { status: 400 });
    }

    // Auto-deactivate excess polls
    const result = await autoDeactivateExcessPolls(session.user.id, newTier);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to deactivate polls' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      deactivatedPolls: result.deactivatedPolls,
      message: `Successfully deactivated ${result.deactivatedPolls} polls`
    });
  } catch (error) {
    console.error('Error auto-deactivating polls:', error);
    return NextResponse.json(
      { error: 'Failed to auto-deactivate polls' },
      { status: 500 }
    );
  }
}

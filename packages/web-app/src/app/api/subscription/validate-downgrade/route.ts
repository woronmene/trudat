import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { validateSubscriptionDowngrade } from '@/lib/subscription-proration';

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

    // Validate the downgrade
    const validation = await validateSubscriptionDowngrade(session.user.id, newTier);

    return NextResponse.json(validation);
  } catch (error) {
    console.error('Error validating subscription downgrade:', error);
    return NextResponse.json(
      { error: 'Failed to validate downgrade' },
      { status: 500 }
    );
  }
}

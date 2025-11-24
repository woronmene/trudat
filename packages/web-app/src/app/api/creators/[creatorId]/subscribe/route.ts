import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(request: Request, { params }: { params: Promise<{ creatorId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { creatorId } = await params;
    if (!creatorId) {
      return NextResponse.json({ error: 'Creator ID is required' }, { status: 400 });
    }
    const body = await request.json();
    const { enabled } = body;
    if (typeof enabled !== 'boolean') {
      return NextResponse.json({ error: 'Enabled flag is required' }, { status: 400 });
    }
    
    if (enabled) {
      // Create or update subscription using upsert
      await prisma.$runCommandRaw({
        update: 'CreatorSubscription',
        updates: [{
          q: {
            subscriberId: session.user.id,
            creatorId,
          },
          u: {
            $set: {
              subscriberId: session.user.id,
              creatorId,
              createdAt: new Date(),
              updatedAt: new Date(),
            }
          },
          upsert: true,
        }],
      });
    } else {
      // Remove subscription
      await prisma.$runCommandRaw({
        delete: 'CreatorSubscription',
        deletes: [{
          q: {
            subscriberId: session.user.id,
            creatorId,
          },
          limit: 1,
        }],
      });
    }
    return NextResponse.json({ success: true, enabled });
  } catch (error) {
    console.error('Error toggling creator subscription:', error);
    return NextResponse.json({ error: 'Failed to toggle creator subscription' }, { status: 500 });
  }
} 
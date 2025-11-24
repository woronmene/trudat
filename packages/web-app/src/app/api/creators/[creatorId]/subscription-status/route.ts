import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(request: Request, { params }: { params: Promise<{ creatorId: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const resolvedParams = await params;
    const { creatorId } = resolvedParams;
    
    if (!creatorId) {
      return NextResponse.json({ error: 'Creator ID is required' }, { status: 400 });
    }
    
    // Use direct MongoDB query since Prisma client hasn't been regenerated
    const subscription = await prisma.$runCommandRaw({
      find: 'CreatorSubscription',
      filter: {
        subscriberId: session.user.id,
        creatorId,
      },
      limit: 1,
    });

    // Type guard to check if the response has the expected structure
    const isSubscribed = subscription && 
      typeof subscription === 'object' && 
      subscription !== null &&
      'cursor' in subscription &&
      subscription.cursor &&
      typeof subscription.cursor === 'object' &&
      subscription.cursor !== null &&
      'firstBatch' in subscription.cursor &&
      Array.isArray(subscription.cursor.firstBatch) &&
      subscription.cursor.firstBatch.length > 0;
    
    return NextResponse.json({ isSubscribed });
  } catch (error) {
    console.error('Error checking creator subscription status:', error);
    return NextResponse.json({ error: 'Failed to check creator subscription status' }, { status: 500 });
  }
} 
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let preferences = await prisma.notificationPreferences.findUnique({
      where: { userId: session.user.id }
    });

    if (!preferences) {
      // Create default preferences if they don't exist
      preferences = await prisma.notificationPreferences.create({
        data: {
          userId: session.user.id,
          // All defaults are true as defined in the schema
        }
      });
    }

    return NextResponse.json(preferences);
  } catch (error) {
    console.error('Error fetching notification preferences:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const allowedKeys = [
      'pollReactions',
      'pollComments',
      'pollShares',
      'pollUpdates',
      'pollTrends',
      'adApprovals',
      'adRejections',
      'subscriptionUpdates',
      'marketplaceNotifications',
      'emailNotifications',
      'pushNotifications',
      'inAppNotifications'
    ] as const;

    const updates: Record<string, boolean> = {};
    for (const key of allowedKeys) {
      if (key in body) {
        updates[key] = Boolean(body[key as keyof typeof body]);
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid preference keys provided' }, { status: 400 });
    }

    const preferences = await prisma.notificationPreferences.upsert({
      where: { userId: session.user.id },
      update: updates,
      create: {
        userId: session.user.id,
        ...updates,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    return NextResponse.json(preferences);
  } catch (error) {
    console.error('Error updating notification preferences:', error);
    return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
  }
} 
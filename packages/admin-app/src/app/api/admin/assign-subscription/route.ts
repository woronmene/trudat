import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';
import { autoDeactivateExcessPolls, autoReactivateArchivedPolls } from '@/lib/subscription-proration';

export async function POST(request: NextRequest) {
  try {
    const authResult = await requireAdminAuth(request, undefined, 'subscriptions.manage');
    if (authResult instanceof NextResponse) {
      return authResult;
    }
    const { admin } = authResult;

    const body = await request.json();
    const { userId, tierName, endDate, notes } = body;

    if (!userId || !tierName) {
      return NextResponse.json({ error: 'User ID and tier name are required' }, { status: 400 });
    }

    // Validate tier name
    const validTiers = ['bronze', 'silver', 'gold', 'platinum'];
    if (!validTiers.includes(tierName.toLowerCase())) {
      return NextResponse.json({ error: 'Invalid tier name' }, { status: 400 });
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Deactivate current active subscriptions
    await prisma.userSubscription.updateMany({
      where: {
        userId: userId,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    // Create new subscription
    const newSubscription = await prisma.userSubscription.create({
      data: {
        userId: userId,
        tierName: tierName.toLowerCase(),
        isActive: true,
        startDate: new Date(),
        endDate: endDate ? new Date(endDate) : null,
        autoRenew: false,
        amount: 0, // Admin-granted subscriptions are free
        currency: 'USD',
        isAdminGranted: true,
        grantedBy: admin.id,
        grantedAt: new Date(),
        notes: notes || null,
      },
    });

    // Update user level
    await prisma.user.update({
      where: { id: userId },
      data: { userLevel: tierName.toLowerCase() as any },
    });

    // Handle poll management based on tier change direction
    if (user.userLevel !== tierName.toLowerCase()) {
      const TIER_ORDER = ['bronze', 'silver', 'gold', 'platinum'];
      const currentRank = TIER_ORDER.indexOf(user.userLevel);
      const newRank = TIER_ORDER.indexOf(tierName.toLowerCase());
      const isUpgrade = newRank > currentRank;
      
      if (isUpgrade) {
        // For admin upgrades: Only auto-reactivate if explicitly requested in notes
        // This gives admins control over poll reactivation
        if (notes && notes.toLowerCase().includes('reactivate polls')) {
          const reactivationResult = await autoReactivateArchivedPolls(userId, tierName.toLowerCase());
          if (reactivationResult.reactivatedPolls > 0) {
            console.log(`Admin explicitly requested: Auto-reactivated ${reactivationResult.reactivatedPolls} polls for user ${userId} during admin upgrade to ${tierName}`);
          }
        } else {
          console.log(`Admin upgrade to ${tierName} for user ${userId} - polls remain archived (no automatic reactivation)`);
        }
      } else {
        // Auto-deactivate excess polls for downgrades
        const deactivationResult = await autoDeactivateExcessPolls(userId, tierName.toLowerCase());
        if (deactivationResult.deactivatedPolls > 0) {
          console.log(`Auto-deactivated ${deactivationResult.deactivatedPolls} polls for user ${userId} during admin downgrade to ${tierName}`);
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      subscription: newSubscription,
      message: 'Subscription assigned successfully'
    });
  } catch (error) {
    console.error('Error assigning subscription:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

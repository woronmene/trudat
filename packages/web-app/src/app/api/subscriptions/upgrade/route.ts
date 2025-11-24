import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { processSubscriptionUpgrade, calculateProration } from '@/lib/subscription-proration';
import prisma from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ 
        error: 'Unauthorized',
        details: 'Please sign in to upgrade your subscription'
      }, { status: 401 });
    }

    // Validate request body
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      return NextResponse.json({ 
        error: 'Invalid request body',
        details: 'Request body must be valid JSON'
      }, { status: 400 });
    }

    const { newTier, paymentMethodId, autoDeactivatePolls } = body;

    if (!newTier) {
      return NextResponse.json({ 
        error: 'New tier is required',
        details: 'Please specify the tier you want to upgrade to'
      }, { status: 400 });
    }

    // Validate tier
    const validTiers = ['bronze', 'silver', 'gold', 'platinum'];
    if (!validTiers.includes(newTier.toLowerCase())) {
      return NextResponse.json({ 
        error: 'Invalid tier',
        details: `Valid tiers are: ${validTiers.join(', ')}`
      }, { status: 400 });
    }

    // Get current subscription for proration calculation
    let currentSubscription;
    try {
      currentSubscription = await prisma.userSubscription.findFirst({
        where: {
          userId: session.user.id,
          isActive: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
    } catch (dbError) {
      console.error('Database error fetching current subscription:', dbError);
      return NextResponse.json({ 
        error: 'Database error',
        details: 'Failed to fetch current subscription'
      }, { status: 500 });
    }

    // Process the upgrade
    let result;
    try {
      result = await processSubscriptionUpgrade(
        session.user.id,
        newTier,
        paymentMethodId,
        autoDeactivatePolls || false
      );
    } catch (upgradeError) {
      console.error('Error in processSubscriptionUpgrade:', upgradeError);
      return NextResponse.json({ 
        error: 'Upgrade processing failed',
        details: upgradeError instanceof Error ? upgradeError.message : 'Unknown error'
      }, { status: 500 });
    }

    if (!result.success) {
      return NextResponse.json({ 
        error: result.error || 'Failed to process upgrade',
        details: result.details || 'Unknown error occurred during upgrade'
      }, { status: 500 });
    }

    // Return proration details and success
    return NextResponse.json({
      success: true,
      message: 'Subscription upgraded successfully',
      proration: result.proration,
      stripeInvoiceId: result.stripeInvoiceId,
      newTier,
      currentTier: result.proration.currentTier
    });

  } catch (error) {
    console.error('Error processing subscription upgrade:', error);
    
    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('prisma')) {
        return NextResponse.json({ 
          error: 'Database error',
          details: 'Failed to update subscription in database'
        }, { status: 500 });
      }
    }
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: 'An unexpected error occurred. Please try again later.'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ 
        error: 'Unauthorized',
        details: 'Please sign in to view upgrade options'
      }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const newTier = searchParams.get('newTier');

    if (!newTier) {
      return NextResponse.json({ 
        error: 'New tier is required',
        details: 'Please specify the tier you want to upgrade to'
      }, { status: 400 });
    }

    // Validate tier
    const validTiers = ['bronze', 'silver', 'gold', 'platinum'];
    if (!validTiers.includes(newTier.toLowerCase())) {
      return NextResponse.json({ 
        error: 'Invalid tier',
        details: `Valid tiers are: ${validTiers.join(', ')}`
      }, { status: 400 });
    }

    // Get current subscription
    let currentSubscription;
    try {
      currentSubscription = await prisma.userSubscription.findFirst({
        where: {
          userId: session.user.id,
          isActive: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
    } catch (dbError) {
      console.error('Database error fetching current subscription:', dbError);
      return NextResponse.json({ 
        error: 'Database error',
        details: 'Failed to fetch current subscription'
      }, { status: 500 });
    }

    if (!currentSubscription) {
      return NextResponse.json({
        success: true,
        proration: {
          currentTier: 'none',
          newTier,
          currentPrice: 0,
          newPrice: 0,
          currentStartDate: new Date(),
          currentEndDate: new Date(),
          upgradeDate: new Date(),
          totalDays: 0,
          usedDays: 0,
          unusedDays: 0,
          dailyRate: 0,
          newDailyRate: 0,
          credit: 0,
          newCharge: 0,
          netCharge: 0,
          prorationType: 'upgrade'
        },
        isNewSubscription: true
      });
    }

    // Calculate proration preview
    const proration = calculateProration(
      currentSubscription.tierName,
      newTier,
      currentSubscription.startDate,
      currentSubscription.endDate,
      new Date()
    );

    return NextResponse.json({
      success: true,
      proration,
      isNewSubscription: false,
      currentSubscription: {
        tierName: currentSubscription.tierName,
        startDate: currentSubscription.startDate,
        endDate: currentSubscription.endDate,
        amount: currentSubscription.amount
      }
    });

  } catch (error) {
    console.error('Error calculating proration preview:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

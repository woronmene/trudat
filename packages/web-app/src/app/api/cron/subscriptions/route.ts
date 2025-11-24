import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { autoDeactivateExcessPolls } from '@/lib/subscription-proration';

export async function GET(req: Request) {
  try {
    // Verify cron job secret
    const authHeader = req.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const now = new Date();
    
    // Find subscriptions expiring within 20 days (including non-expiring ones for notifications)
    const subscriptions = await prisma.userSubscription.findMany({
      where: {
        isActive: true,
        OR: [
          {
            endDate: {
              lte: new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
            },
          },
          {
            endDate: null, // Non-expiring subscriptions
          }
        ]
      },
      include: {
        user: true,
      },
    });

    let processedCount = 0;
    let notificationsSent = 0;
    let downgradesProcessed = 0;

    for (const subscription of subscriptions) {
      // Skip non-expiring subscriptions for expiry processing
      if (!subscription.endDate) {
        continue;
      }

      const daysUntilExpiration = Math.ceil(
        (subscription.endDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
      );

      // Send notifications at specific intervals
      if ([20, 10, 7, 3, 1].includes(daysUntilExpiration)) {
        try {
          await sendEmail({
            to: subscription.user.email,
            subject: 'Subscription Expiring Soon',
            text: `Your ${subscription.tierName} subscription will expire in ${daysUntilExpiration} day${daysUntilExpiration === 1 ? '' : 's'}. Please renew to maintain your premium features.`,
          });
          notificationsSent++;
        } catch (emailError) {
          console.error(`Failed to send expiry notification to ${subscription.user.email}:`, emailError);
        }
      }

      // Handle expired subscriptions
      if (daysUntilExpiration <= 0) {
        try {
          // Auto-deactivate excess polls before downgrading
          const deactivationResult = await autoDeactivateExcessPolls(
            subscription.userId, 
            'bronze'
          );

          // Downgrade user to bronze level
          await prisma.user.update({
            where: { id: subscription.userId },
            data: { userLevel: 'bronze' }
          });

          // Deactivate the subscription
          await prisma.userSubscription.update({
            where: {
              id: subscription.id,
            },
            data: {
              isActive: false,
            },
          });

          // Send expiration notification
          await sendEmail({
            to: subscription.user.email,
            subject: 'Subscription Expired',
            text: `Your ${subscription.tierName} subscription has expired. Your account has been downgraded to bronze level. ${deactivationResult.deactivatedPolls > 0 ? `${deactivationResult.deactivatedPolls} polls were automatically deactivated due to tier limits. ` : ''}Renew your subscription to restore premium features.`,
          });

          downgradesProcessed++;
        } catch (downgradeError) {
          console.error(`Failed to process downgrade for user ${subscription.userId}:`, downgradeError);
        }
      }

      processedCount++;
    }

    return NextResponse.json({ 
      success: true, 
      message: `Processed ${processedCount} subscriptions`,
      details: {
        notificationsSent,
        downgradesProcessed,
        totalProcessed: processedCount
      }
    });
  } catch (error) {
    console.error('Error processing subscription cron job:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { sendEmail } from '@/lib/email';

export async function GET(req: Request) {
  try {
    // Get system settings
    const settings = await prisma.systemSettings.findFirst({
      where: { key: 'poll_management' }
    });
    
    // Use default values if settings not found
    const inactivePollArchiveDays = settings?.value ? parseInt(settings.value) : 30;
    const closedPollArchiveDays = 7; // Default value
    const autoArchiveClosedPolls = true; // Default value

    // Check for polls that are about to expire in 14 days
    const twoWeeksFromNow = new Date();
    twoWeeksFromNow.setDate(twoWeeksFromNow.getDate() + 14);

    const expiringPolls = await prisma.poll.findMany({
      where: {
        status: 'active',
        endDate: {
          lte: twoWeeksFromNow,
          gt: new Date(), // Only get polls that haven't expired yet
        },
      },
      include: {
        user: true,
      },
    });

    // Send expiry notifications
    for (const poll of expiringPolls) {
      if (poll.user && poll.user.email) {
        await sendEmail({
          to: poll.user.email,
          subject: 'Poll Expiring Soon',
          text: `Your poll "${poll.title}" will expire on ${new Date(poll.endDate!).toLocaleDateString()}. Consider extending the duration if needed.`,
        });
      }
    }

    // Check for inactive polls
    const inactiveDaysAgo = new Date();
    inactiveDaysAgo.setDate(inactiveDaysAgo.getDate() - inactivePollArchiveDays);

    const inactivePolls = await prisma.poll.findMany({
      where: {
        status: 'active',
        votes: {
          none: {
            createdAt: {
              gte: inactiveDaysAgo,
            },
          },
        },
      },
      include: {
        user: true,
        _count: {
          select: {
            votes: true,
          },
        },
      },
    });

    // Send inactivity notifications and archive if enabled
    for (const poll of inactivePolls) {
      if (poll.user && poll.user.email) {
        await sendEmail({
          to: poll.user.email,
          subject: 'Poll Inactivity Notice',
          text: `Your poll "${poll.title}" has been inactive for ${inactivePollArchiveDays} days. It will be automatically archived.`,
        });
      }

      // Archive the poll
      await prisma.poll.update({
        where: { id: poll.id },
        data: { status: 'archived' },
      });
    }

    // Check for closed polls that need to be archived
    if (autoArchiveClosedPolls) {
      const closedDaysAgo = new Date();
      closedDaysAgo.setDate(closedDaysAgo.getDate() - closedPollArchiveDays);

      const closedPolls = await prisma.poll.findMany({
        where: {
          status: 'closed',
          updatedAt: {
            lte: closedDaysAgo,
          },
        },
        include: {
          user: true,
        },
      });

      // Archive closed polls and notify users
      for (const poll of closedPolls) {
        if (poll.user && poll.user.email) {
          await sendEmail({
            to: poll.user.email,
            subject: 'Poll Archived',
            text: `Your closed poll "${poll.title}" has been automatically archived after ${closedPollArchiveDays} days.`,
          });
        }

        await prisma.poll.update({
          where: { id: poll.id },
          data: { status: 'archived' },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error processing poll cron job:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
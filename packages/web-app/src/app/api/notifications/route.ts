import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { translateNotification } from '@/lib/notificationTranslations';
import { type Language } from '@/lib/i18n/translations';

// Helper function to check if user is admin (not used for platform users)
// Note: Platform users use userLevel, admins login on separate interface
async function isAdmin(userId: string) {
  return false; // Platform users are not admins
}

// Helper function to get user's language preference
async function getUserLanguage(userId: string): Promise<Language> {
  // Default to English since User model doesn't have language field
  return 'English';
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's language preference
    const userLanguage = await getUserLanguage(session.user.id);

    // Fetch notifications from the database
    const notifications = await prisma.notification.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50 // Limit to 50 most recent notifications
    });

    // Translate notifications based on user's language preference
    const translatedNotifications = notifications.map(notification => {
      // If the notification has a custom message, use it as is
      if (notification.message && notification.message.trim() !== '') {
        return {
          id: notification.id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          data: notification.data,
          actionUrl: notification.actionUrl,
          isRead: notification.isRead,
          createdAt: notification.createdAt.toISOString(),
          saved: false // TODO: Add saved field to schema if needed
        };
      }
      
      // Otherwise, translate based on type
      const translation = translateNotification(notification.type, userLanguage);
      return {
        id: notification.id,
        type: notification.type,
        title: notification.title,
        message: translation.message,
        data: notification.data,
        actionUrl: notification.actionUrl,
        isRead: notification.isRead,
        createdAt: notification.createdAt.toISOString(),
        saved: false // TODO: Add saved field to schema if needed
      };
    });

    return NextResponse.json({
      success: true,
      notifications: translatedNotifications,
      language: userLanguage
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    // Return empty array instead of error for better UX
    return NextResponse.json({
      success: true,
      notifications: [],
      language: 'English'
    });
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { type, message, userId } = await request.json();

    // TODO: Implement notification creation when proper notification model is defined
    // For now, return mock notification
    const notification = { id: 'mock-id', type, message, userId };

    return NextResponse.json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { notificationId } = await request.json();

    // TODO: Implement notification update when proper notification model is defined
    // For now, return mock notification
    const notification = { id: notificationId, userId: session.user.id, isRead: true };

    return NextResponse.json(notification);
  } catch (error) {
    console.error('Error updating notification:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { isRead } = await request.json();
    const { id } = await params;

    // Update the notification in the database
    const updatedNotification = await prisma.notification.update({
      where: { 
        id: id,
        userId: session.user.id // Ensure user can only update their own notifications
      },
      data: { isRead: isRead }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Notification read status updated',
      notification: updatedNotification
    });
  } catch (error) {
    console.error('Failed to update notification:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to update notification' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Delete the notification from the database
    await prisma.notification.delete({
      where: { 
        id: id,
        userId: session.user.id // Ensure user can only delete their own notifications
      }
    });

    return NextResponse.json({ 
      success: true, 
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Failed to delete notification:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to delete notification' },
      { status: 500 }
    );
  }
} 
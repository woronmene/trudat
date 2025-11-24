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

    // Get user's language preference
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { preferredLanguage: true }
    });

    // Use upsert to either get existing preferences or create new ones
    const preferences = await prisma.notificationPreferences.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id
      },
      update: {}
    });

    return NextResponse.json({
      ...preferences,
      language: user?.preferredLanguage || 'English'
    });
  } catch (error) {
    console.error('Error in /api/user/preferences:', error);
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    // Handle language preference updates
    if (data.language) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { preferredLanguage: data.language }
      });
    }

    // Handle notification preferences
    const preferences = await prisma.notificationPreferences.update({
      where: { userId: session.user.id },
      data: {
        ...data
      }
    });

    return NextResponse.json(preferences);
  } catch (error) {
    console.error('Error in /api/user/preferences:', error);
    return NextResponse.json({ error: 'Failed to update preferences' }, { status: 500 });
  }
} 
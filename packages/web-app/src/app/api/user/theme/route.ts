import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// Get user's theme preference
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { preferredTheme: true }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      theme: user.preferredTheme || 'dark' 
    });
  } catch (error) {
    console.error('Error fetching user theme:', error);
    return NextResponse.json({ error: 'Failed to fetch theme' }, { status: 500 });
  }
}

// Update user's theme preference
export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { theme } = await request.json();

    // Validate theme value
    const validThemes = ['dark', 'light', 'rainbow'];
    if (!validThemes.includes(theme)) {
      return NextResponse.json({ error: 'Invalid theme value' }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: { 
        preferredTheme: theme,
        updatedAt: new Date()
      },
      select: { 
        id: true, 
        preferredTheme: true 
      }
    });

    return NextResponse.json({ 
      success: true,
      theme: updatedUser.preferredTheme 
    });
  } catch (error) {
    console.error('Error updating user theme:', error);
    return NextResponse.json({ error: 'Failed to update theme' }, { status: 500 });
  }
}

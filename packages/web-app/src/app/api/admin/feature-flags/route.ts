import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { FEATURE_FLAGS } from '@trudat/shared';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { userLevel: true }
    });

    if (!user || !['gold', 'platinum'].includes(user.userLevel.toLowerCase())) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Get all feature flags
    const featureFlags = await prisma.featureFlag.findMany({
      orderBy: { name: 'asc' }
    });

    return NextResponse.json({ featureFlags });
  } catch (error) {
    console.error('Error fetching feature flags:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { userLevel: true, id: true }
    });

    if (!user || !['gold', 'platinum'].includes(user.userLevel.toLowerCase())) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { name, isEnabled, description } = body;

    if (!name || typeof isEnabled !== 'boolean') {
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    // Validate that the feature flag name exists in our constants
    const validFlagNames = Object.values(FEATURE_FLAGS);
    if (!validFlagNames.includes(name)) {
      return NextResponse.json({ error: 'Invalid feature flag name' }, { status: 400 });
    }

    // Update or create the feature flag
    const featureFlag = await prisma.featureFlag.upsert({
      where: { name },
      update: {
        isEnabled,
        description: description || null,
        updatedBy: user.id,
        updatedAt: new Date()
      },
      create: {
        name,
        isEnabled,
        description: description || null,
        createdBy: user.id,
        updatedBy: user.id
      }
    });

    return NextResponse.json({ 
      success: true, 
      featureFlag,
      message: `Feature flag ${name} ${isEnabled ? 'enabled' : 'disabled'} successfully`
    });
  } catch (error) {
    console.error('Error updating feature flag:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

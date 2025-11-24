import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// GET /api/admin/marketplace-settings - Get marketplace settings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { userRoles: { include: { role: true } } }
    });

    const isAdmin = user?.userRoles.some(ur => ur.role.name === 'admin');
    if (!isAdmin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Get marketplace settings from database or return defaults
    const settings = await prisma.adminSetting.findMany({
      where: {
        key: { in: ['marketplace.includeEndedPolls', 'marketplace.includeArchivedPolls'] }
      }
    });

    const includeEndedPolls = settings.find(s => s.key === 'marketplace.includeEndedPolls')?.value === 'true';
    const includeArchivedPolls = settings.find(s => s.key === 'marketplace.includeArchivedPolls')?.value === 'true';

    return NextResponse.json({
      includeEndedPolls: includeEndedPolls || false,
      includeArchivedPolls: includeArchivedPolls || false
    });

  } catch (error) {
    console.error('Error fetching marketplace settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/marketplace-settings - Update marketplace settings
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { userRoles: { include: { role: true } } }
    });

    const isAdmin = user?.userRoles.some(ur => ur.role.name === 'admin');
    if (!isAdmin) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { includeEndedPolls, includeArchivedPolls } = body;

    // Update or create settings
    await Promise.all([
      prisma.adminSetting.upsert({
        where: { key: 'marketplace.includeEndedPolls' },
        update: { value: includeEndedPolls ? 'true' : 'false' },
        create: { 
          key: 'marketplace.includeEndedPolls', 
          value: includeEndedPolls ? 'true' : 'false',
          description: 'Include ended polls in marketplace listings'
        }
      }),
      prisma.adminSetting.upsert({
        where: { key: 'marketplace.includeArchivedPolls' },
        update: { value: includeArchivedPolls ? 'true' : 'false' },
        create: { 
          key: 'marketplace.includeArchivedPolls', 
          value: includeArchivedPolls ? 'true' : 'false',
          description: 'Include archived polls in marketplace listings'
        }
      })
    ]);

    return NextResponse.json({ 
      success: true,
      message: 'Marketplace settings updated successfully'
    });

  } catch (error) {
    console.error('Error updating marketplace settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

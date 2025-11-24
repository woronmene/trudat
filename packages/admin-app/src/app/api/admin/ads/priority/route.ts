import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'ADS_PRIORITY_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Get all ads with their current priorities
    const ads = await prisma.bannerAd.findMany({
      select: {
        id: true,
        title: true,
        adType: true,
        status: true,
        priority: true,
        paymentStatus: true,
        createdAt: true,
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' }
      ]
    });

    await writeAudit({ adminId: admin.id, action: 'ADS_PRIORITY_GET', outcome: 'SUCCESS' });
    return NextResponse.json({ success: true, ads });
  } catch (error) {
    console.error('Error fetching ad priorities:', error);
    await writeAudit({ adminId: admin.id, action: 'ADS_PRIORITY_GET', outcome: 'ERROR' });
    return NextResponse.json({ error: 'Failed to fetch ad priorities' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'ADS_PRIORITY_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { adId, priority } = await request.json();

    if (!adId || typeof priority !== 'number' || priority < 0 || priority > 100) {
      return NextResponse.json({ error: 'Invalid ad ID or priority (0-100)' }, { status: 400 });
    }

    // Update the ad priority
    const updatedAd = await prisma.bannerAd.update({
      where: { id: adId },
      data: { priority },
      select: {
        id: true,
        title: true,
        priority: true,
        adType: true
      }
    });

    await writeAudit({ 
      adminId: admin.id, 
      action: 'ADS_PRIORITY_UPDATE', 
      outcome: 'SUCCESS', 
      req: request,
      metadata: { details: `Updated ad "${updatedAd.title}" priority to ${priority}` }
    });

    return NextResponse.json({ 
      success: true, 
      message: `Priority updated for "${updatedAd.title}"`,
      ad: updatedAd
    });
  } catch (error) {
    console.error('Error updating ad priority:', error);
    await writeAudit({ adminId: admin.id, action: 'ADS_PRIORITY_UPDATE', outcome: 'ERROR', req: request });
    return NextResponse.json({ error: 'Failed to update ad priority' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'ADS_PRIORITY_BULK_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { updates } = await request.json();

    if (!Array.isArray(updates)) {
      return NextResponse.json({ error: 'Updates must be an array' }, { status: 400 });
    }

    // Validate all updates
    for (const update of updates) {
      if (!update.adId || typeof update.priority !== 'number' || update.priority < 0 || update.priority > 100) {
        return NextResponse.json({ error: 'Invalid update data' }, { status: 400 });
      }
    }

    // Perform bulk update
    const updatePromises = updates.map(update =>
      prisma.bannerAd.update({
        where: { id: update.adId },
        data: { priority: update.priority }
      })
    );

    await Promise.all(updatePromises);

    await writeAudit({ 
      adminId: admin.id, 
      action: 'ADS_PRIORITY_BULK_UPDATE', 
      outcome: 'SUCCESS', 
      req: request,
      metadata: { details: `Bulk updated ${updates.length} ad priorities` }
    });

    return NextResponse.json({ 
      success: true, 
      message: `Updated priorities for ${updates.length} ads`
    });
  } catch (error) {
    console.error('Error bulk updating ad priorities:', error);
    await writeAudit({ adminId: admin.id, action: 'ADS_PRIORITY_BULK_UPDATE', outcome: 'ERROR', req: request });
    return NextResponse.json({ error: 'Failed to update ad priorities' }, { status: 500 });
  }
}

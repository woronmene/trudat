import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_GET', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;
    
    const ad = await prisma.bannerAd.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            userLevel: true
          }
        },
        admin: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    if (!ad) {
      await writeAudit({ adminId: admin.id, action: 'AD_GET', outcome: 'ERROR', req: request, metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    await writeAudit({ adminId: admin.id, action: 'AD_GET', outcome: 'SUCCESS', req: request, metadata: { id } });
    return NextResponse.json(ad);
  } catch (error) {
    console.error('Error fetching ad:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_GET', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    
    // Validate the ad exists
    const existingAd = await prisma.bannerAd.findUnique({
      where: { id }
    });

    if (!existingAd) {
      await writeAudit({ adminId: admin.id, action: 'AD_UPDATE', outcome: 'ERROR', req: request, metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    // Update the ad
    const updatedAd = await prisma.bannerAd.update({
      where: { id },
      data: {
        ...body,
        updatedAt: new Date()
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
            userLevel: true
          }
        },
        admin: {
          select: {
            id: true,
            email: true,
            username: true,
            firstName: true,
            lastName: true
          }
        }
      }
    });

    await writeAudit({ adminId: admin.id, action: 'AD_UPDATE', outcome: 'SUCCESS', req: request, metadata: { id, changes: body } });
    return NextResponse.json(updatedAd);
  } catch (error) {
    console.error('Error updating ad:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_UPDATE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_DELETE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { id } = await params;
    
    // Validate the ad exists
    const existingAd = await prisma.bannerAd.findUnique({
      where: { id }
    });

    if (!existingAd) {
      await writeAudit({ adminId: admin.id, action: 'AD_DELETE', outcome: 'ERROR', req: request, metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Ad not found' }, { status: 404 });
    }

    // Delete the ad
    await prisma.bannerAd.delete({
      where: { id }
    });

    await writeAudit({ adminId: admin.id, action: 'AD_DELETE', outcome: 'SUCCESS', req: request, metadata: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting ad:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_DELETE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'ADS_LIST', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as 'draft' | 'pending' | 'active' | 'paused' | 'expired' | 'rejected' | null;
    const adType = searchParams.get('adType') as 'platform' | 'paid' | null;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const start = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (adType) {
      where.adType = adType;
    }

    const [ads, total] = await Promise.all([
      prisma.bannerAd.findMany({
        where,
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
              lastName: true,
              userLevel: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        skip: start,
        take: limit
      }),
      prisma.bannerAd.count({ where })
    ]);

    await writeAudit({ adminId: admin.id, action: 'ADS_LIST', outcome: 'SUCCESS', req: request, metadata: { status, adType, page, limit } });
    
    return NextResponse.json({
      ads,
      pagination: {
        currentPage: page,
        totalItems: total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching ads:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'ADS_LIST', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_CREATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const {
      title,
      description,
      imageUrl,
      s3Key,
      linkUrl,
      adType = 'platform',
      priority = 1,
      startDate,
      endDate,
      geoRegions = [],
      userLevels = [],
      isGlobal = true,
      userId = null,
      amount = null
    } = body;

    // Validate required fields
    if (!title || !imageUrl || !linkUrl) {
      await writeAudit({ adminId: admin.id, action: 'AD_CREATE', outcome: 'ERROR', req: request, metadata: { missingFields: 'title, imageUrl, or linkUrl' } });
      return NextResponse.json({ error: 'Missing required fields: title, imageUrl, linkUrl' }, { status: 400 });
    }

    // Create the banner ad
    const bannerAd = await prisma.bannerAd.create({
      data: {
        title,
        description,
        imageUrl,
        s3Key,
        linkUrl,
        adType,
        priority,
        startDate: startDate ? new Date(startDate) : new Date(),
        endDate: endDate ? new Date(endDate) : null,
        geoRegions,
        userLevels,
        isGlobal,
        userId,
        amount,
        createdBy: admin.id,
        status: adType === 'platform' ? 'active' : 'pending'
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
            lastName: true,
            userLevel: true
          }
        }
      }
    });

    await writeAudit({ adminId: admin.id, action: 'AD_CREATE', outcome: 'SUCCESS', req: request, metadata: { adId: bannerAd.id, adType } });
    return NextResponse.json(bannerAd, { status: 201 });
  } catch (error) {
    console.error('Error creating ad:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'AD_CREATE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

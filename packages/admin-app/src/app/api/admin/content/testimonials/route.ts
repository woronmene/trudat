import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'TESTIMONIALS_LIST', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') as 'pending' | 'approved' | 'rejected' | null;
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const start = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [testimonials, total] = await Promise.all([
      prisma.testimonial.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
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
      prisma.testimonial.count({ where })
    ]);

    await writeAudit({ adminId: admin.id, action: 'TESTIMONIALS_LIST', outcome: 'SUCCESS', req: request, metadata: { status, page, limit } });
    
    return NextResponse.json({
      testimonials,
      pagination: {
        currentPage: page,
        totalItems: total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    await writeAudit({ adminId: admin?.id ?? null, action: 'TESTIMONIALS_LIST', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

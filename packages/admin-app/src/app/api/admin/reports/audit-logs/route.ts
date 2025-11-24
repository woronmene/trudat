import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';

export async function GET(request: NextRequest) {
  const guard = await requireAnyRole([
    'OwnerAdmin',
    'SuperAdmin',
    'SystemAdmin',
    'FinanceAdmin',
    'LegalAdmin',
    'AnalyticsAdmin',
    'ContentAdmin',
    'SubscriptionAdmin'
  ]);
  if (!guard.allowed) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10)));
  const action = searchParams.get('action') || undefined;
  const outcome = searchParams.get('outcome') || undefined;

  const where: any = {};
  if (action) where.action = action;
  if (outcome) where.details = { path: ['outcome'], equals: outcome } as any;

  const [total, items] = await Promise.all([
    prisma.adminActionLog.count({ where }),
    prisma.adminActionLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        action: true,
        adminId: true,
        targetType: true,
        targetId: true,
        details: true,
        createdAt: true,
      }
    })
  ]);

  return NextResponse.json({
    page,
    limit,
    total,
    items
  });
}



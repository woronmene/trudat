import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET(request: NextRequest) {
  try {
    const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'FinanceAdmin']);
    if (!allowed || !admin) {
      await writeAudit({ adminId: admin?.id ?? null, action: 'SUBSCRIPTIONS_GET', outcome: 'FORBIDDEN', req: request });
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get all subscriptions with user information
    const subscriptions = await prisma.userSubscription.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Calculate statistics
    const totalSubscriptions = subscriptions.length;
    const activeSubscriptions = subscriptions.filter(sub => sub.isActive).length;
    const cancelledSubscriptions = subscriptions.filter(sub => !sub.isActive).length;
    
    // Calculate monthly revenue (sum of all active subscriptions)
    const monthlyRevenue = subscriptions
      .filter(sub => sub.isActive)
      .reduce((sum, sub) => sum + sub.amount, 0);
    
    // Calculate average revenue per user
    const averageRevenuePerUser = activeSubscriptions > 0 ? monthlyRevenue / activeSubscriptions : 0;

    const stats = {
      totalSubscriptions,
      activeSubscriptions,
      cancelledSubscriptions,
      monthlyRevenue,
      averageRevenuePerUser,
    };

    // Format subscriptions for frontend
    const formattedSubscriptions = subscriptions.map(sub => ({
      id: sub.id,
      userId: sub.userId,
      username: sub.user.username,
      userEmail: sub.user.email,
      planName: sub.tierName,
      status: sub.isActive ? 'active' : 'cancelled',
      amount: sub.amount,
      nextBillingDate: sub.endDate,
      createdAt: sub.createdAt,
      updatedAt: sub.updatedAt,
    }));

    await writeAudit({ 
      adminId: admin.id, 
      action: 'SUBSCRIPTIONS_GET', 
      outcome: 'SUCCESS', 
      req: request, 
      metadata: { count: formattedSubscriptions.length } 
    });

    return NextResponse.json({
      subscriptions: formattedSubscriptions,
      stats,
    });
  } catch (error) {
    console.error('Error fetching subscriptions:', error);
    await writeAudit({ 
      adminId: null, 
      action: 'SUBSCRIPTIONS_GET', 
      outcome: 'ERROR', 
      req: request, 
      metadata: { error: (error as Error).message } 
    });
    return NextResponse.json({ error: 'Failed to fetch subscriptions' }, { status: 500 });
  }
}

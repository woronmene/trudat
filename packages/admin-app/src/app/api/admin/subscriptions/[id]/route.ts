import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'FinanceAdmin']);
    if (!allowed || !admin) {
      await writeAudit({ adminId: admin?.id ?? null, action: 'SUBSCRIPTION_UPDATE', outcome: 'FORBIDDEN', req: request });
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { id } = params;
    const body = await request.json();
    const { isActive } = body;

    // Check if subscription exists
    const existingSubscription = await prisma.userSubscription.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            email: true
          }
        }
      }
    });

    if (!existingSubscription) {
      await writeAudit({ adminId: admin.id, action: 'SUBSCRIPTION_UPDATE', outcome: 'ERROR', req: request, metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Subscription not found' }, { status: 404 });
    }

    // Update subscription
    const updatedSubscription = await prisma.userSubscription.update({
      where: { id },
      data: {
        isActive: isActive,
        updatedAt: new Date()
      }
    });

    // If deactivating, update user level to bronze
    if (!isActive) {
      await prisma.user.update({
        where: { id: existingSubscription.userId },
        data: { userLevel: 'bronze' }
      });
    }

    await writeAudit({ 
      adminId: admin.id, 
      action: 'SUBSCRIPTION_UPDATE', 
      outcome: 'SUCCESS', 
      req: request, 
      metadata: { 
        id, 
        userId: existingSubscription.userId,
        username: existingSubscription.user.username,
        isActive: isActive
      } 
    });

    return NextResponse.json({ 
      success: true, 
      subscription: updatedSubscription,
      message: `Subscription ${isActive ? 'activated' : 'deactivated'} successfully`
    });
  } catch (error) {
    console.error('Error updating subscription:', error);
    await writeAudit({ adminId: null, action: 'SUBSCRIPTION_UPDATE', outcome: 'ERROR', req: request, metadata: { error: (error as Error).message } });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

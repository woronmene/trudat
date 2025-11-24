import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ reportId: string }> }
) {
  try {
    const { reportId } = await params;
    const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
    if (!allowed || !admin) {
      await writeAudit({ adminId: admin?.id ?? null, action: 'REPORT_UPDATE', outcome: 'FORBIDDEN', req: request });
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    const { action } = await request.json();

    if (!action || !['dismiss', 'actioned'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    // Update the report status
    const updatedReport = await prisma.contentReport.update({
      where: { id: reportId },
      data: { 
        status: action === 'dismiss' ? 'dismissed' : 'actioned',
        updatedAt: new Date()
      }
    });

    await writeAudit({ adminId: admin.id, action: 'REPORT_UPDATE', outcome: 'SUCCESS', req: request, metadata: { reportId, action } });

    return NextResponse.json({ 
      success: true, 
      report: updatedReport 
    });

  } catch (error) {
    console.error('Error updating content report:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

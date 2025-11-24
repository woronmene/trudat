import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function POST(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'MAINTENANCE_TOGGLE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { enabled } = await req.json();
  if (typeof enabled !== 'boolean') return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });

  await prisma.systemSettings.upsert({
    where: { key: 'maintenance_mode' },
    update: { value: enabled ? 'true' : 'false', updatedBy: admin.id },
    create: { key: 'maintenance_mode', value: enabled ? 'true' : 'false', isAdminOnly: true, updatedBy: admin.id },
  });

  await writeAudit({ adminId: admin.id, action: 'MAINTENANCE_TOGGLE', outcome: 'SUCCESS', req, metadata: { enabled } });
  return NextResponse.json({ success: true });
}



import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'MAINTENANCE_STATUS', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const setting = await prisma.systemSettings.findUnique({ where: { key: 'maintenance_mode' } });
  const isMaintenanceMode = setting ? setting.value === 'true' : false;
  await writeAudit({ adminId: admin.id, action: 'MAINTENANCE_STATUS', outcome: 'SUCCESS' });
  return NextResponse.json({ isMaintenanceMode });
}



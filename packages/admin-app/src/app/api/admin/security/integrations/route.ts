import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

const INTEGRATIONS_KEY = 'security_integrations'; // JSON map: { service: { apiKeyMasked: '***', status: 'ok', config: {...} } }

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'SEC_INTEGRATIONS_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const setting = await prisma.systemSettings.findUnique({ where: { key: INTEGRATIONS_KEY } });
  await writeAudit({ adminId: admin.id, action: 'SEC_INTEGRATIONS_GET', outcome: 'SUCCESS' });
  return NextResponse.json({ integrations: setting?.value ? JSON.parse(setting.value) : {} });
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'SEC_INTEGRATIONS_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const payload = await req.json();
  const integrations = typeof payload === 'object' && payload ? payload : {};
  await prisma.systemSettings.upsert({
    where: { key: INTEGRATIONS_KEY },
    update: { value: JSON.stringify(integrations), updatedBy: admin.id },
    create: { key: INTEGRATIONS_KEY, value: JSON.stringify(integrations), isAdminOnly: true, updatedBy: admin.id },
  });
  await writeAudit({ adminId: admin.id, action: 'SEC_INTEGRATIONS_UPDATE', outcome: 'SUCCESS', req });
  return NextResponse.json({ success: true });
}



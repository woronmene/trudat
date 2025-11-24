import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

const CONTENT_KEY = 'maintenance_page_content';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'MAINTENANCE_CONTENT_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const setting = await prisma.systemSettings.findUnique({ where: { key: CONTENT_KEY } });
  const value = setting?.value ? JSON.parse(setting.value) : { title: "We'll be back soon!", message: "We are currently performing scheduled maintenance.", estimatedTime: '30 minutes' };
  await writeAudit({ adminId: admin.id, action: 'MAINTENANCE_CONTENT_GET', outcome: 'SUCCESS' });
  return NextResponse.json(value);
}

export async function POST(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'MAINTENANCE_CONTENT_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const payload = await req.json();
  const value = JSON.stringify({
    title: String(payload.title || ''),
    message: String(payload.message || ''),
    estimatedTime: payload.estimatedTime ? String(payload.estimatedTime) : undefined,
  });
  await prisma.systemSettings.upsert({
    where: { key: CONTENT_KEY },
    update: { value, updatedBy: admin.id },
    create: { key: CONTENT_KEY, value, isAdminOnly: true, updatedBy: admin.id },
  });
  await writeAudit({ adminId: admin.id, action: 'MAINTENANCE_CONTENT_UPDATE', outcome: 'SUCCESS', req });
  return NextResponse.json({ success: true });
}



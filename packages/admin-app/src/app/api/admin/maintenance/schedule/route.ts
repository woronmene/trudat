import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

const SCHEDULE_KEY = 'maintenance_schedule_v1';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'MAINTENANCE_SCHEDULE_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const rec = await prisma.systemSettings.findUnique({ where: { key: SCHEDULE_KEY } });
  const value = rec?.value ? JSON.parse(rec.value) : {
    mode: 'soft',
    timezone: 'UTC',
    startAt: null,
    endAt: null,
    allowlistIps: [] as string[]
  };
  await writeAudit({ adminId: admin.id, action: 'MAINTENANCE_SCHEDULE_GET', outcome: 'SUCCESS' });
  return NextResponse.json(value);
}

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'MAINTENANCE_SCHEDULE_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const mode = body.mode === 'hard' ? 'hard' : 'soft';
  const timezone = typeof body.timezone === 'string' && body.timezone ? body.timezone : 'UTC';
  const startAt = body.startAt ?? null;
  const endAt = body.endAt ?? null;
  const allowlistIps: string[] = Array.isArray(body.allowlistIps)
    ? body.allowlistIps.filter((x: any) => typeof x === 'string' && x.length > 0)
    : typeof body.allowlistIps === 'string'
      ? String(body.allowlistIps).split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  const payload = { mode, timezone, startAt, endAt, allowlistIps };

  await prisma.systemSettings.upsert({
    where: { key: SCHEDULE_KEY },
    create: { key: SCHEDULE_KEY, value: JSON.stringify(payload) },
    update: { value: JSON.stringify(payload) }
  });

  await writeAudit({ adminId: admin.id, action: 'MAINTENANCE_SCHEDULE_UPDATE', outcome: 'SUCCESS', req: request, metadata: { mode, timezone } });
  return NextResponse.json({ success: true });
}



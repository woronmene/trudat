import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

const SCHEDULE_PREFIX = 'legal_publish_';

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','LegalAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'LEGAL_PUBLISH_SCHEDULE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const page = typeof body.page === 'string' ? body.page : 'terms-of-service';
  const requiredLocales: string[] = Array.isArray(body.requiredLocales) ? body.requiredLocales : [];
  const publishAt = body.publishAt || null;

  const key = `${SCHEDULE_PREFIX}${page}`;
  const payload = { page, requiredLocales, publishAt };
  await prisma.adminSetting.upsert({
    where: { key },
    create: { key, value: JSON.stringify(payload) },
    update: { value: JSON.stringify(payload) }
  });

  await writeAudit({ adminId: admin.id, action: 'LEGAL_PUBLISH_SCHEDULE', outcome: 'SUCCESS', req: request, metadata: { page, publishAt } });
  return NextResponse.json({ success: true });
}



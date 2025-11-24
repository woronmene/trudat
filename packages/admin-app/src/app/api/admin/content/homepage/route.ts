import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

const HOMEPAGE_TITLE_KEY = 'admin_homepage_title';
const HOMEPAGE_SUBTITLE_KEY = 'admin_homepage_subtitle';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'HOMEPAGE_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const title = await prisma.systemSettings.findUnique({ where: { key: HOMEPAGE_TITLE_KEY } });
  const subtitle = await prisma.systemSettings.findUnique({ where: { key: HOMEPAGE_SUBTITLE_KEY } });
  await writeAudit({ adminId: admin.id, action: 'HOMEPAGE_GET', outcome: 'SUCCESS' });
  return NextResponse.json({
    title: title?.value || '',
    subtitle: subtitle?.value || '',
  });
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'HOMEPAGE_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const payload = await req.json();
  const title = String(payload.title ?? '');
  const subtitle = String(payload.subtitle ?? '');
  await prisma.systemSettings.upsert({
    where: { key: HOMEPAGE_TITLE_KEY },
    update: { value: title, updatedBy: admin.id },
    create: { key: HOMEPAGE_TITLE_KEY, value: title, isAdminOnly: true, updatedBy: admin.id },
  });
  await prisma.systemSettings.upsert({
    where: { key: HOMEPAGE_SUBTITLE_KEY },
    update: { value: subtitle, updatedBy: admin.id },
    create: { key: HOMEPAGE_SUBTITLE_KEY, value: subtitle, isAdminOnly: true, updatedBy: admin.id },
  });
  await writeAudit({ adminId: admin.id, action: 'HOMEPAGE_UPDATE', outcome: 'SUCCESS', req, metadata: { titleLength: title.length, subtitleLength: subtitle.length } });
  return NextResponse.json({ success: true });
}



import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// Versions stored in AdminSetting as JSON array under key: legal_versions_<page>_<lang>
function versionsKey(page: string, lang: string) {
  return `legal_versions_${page}_${lang}`;
}

export async function GET(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin','SuperAdmin','LegalAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'LEGAL_VERSIONS_GET', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const { searchParams } = new URL(request.url);
  const page = searchParams.get('page') || 'terms-of-service';
  const lang = searchParams.get('lang') || 'en';
  const key = versionsKey(page, lang);
  const rec = await prisma.adminSetting.findUnique({ where: { key } });
  const list = rec?.value ? JSON.parse(rec.value) : [];
  await writeAudit({ adminId: admin.id, action: 'LEGAL_VERSIONS_GET', outcome: 'SUCCESS', req: request, metadata: { page, lang, count: list.length } });
  return NextResponse.json({ items: list });
}



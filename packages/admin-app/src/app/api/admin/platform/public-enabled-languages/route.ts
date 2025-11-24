import { NextResponse } from 'next/server';
import { getSystemSetting } from '@/lib/mongo';
import { requireAnyRole } from '@/lib/admin-guards';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const raw = await getSystemSetting('enabled_languages');
  const enabledLanguages = raw ? JSON.parse(raw) : ['English'];
  return NextResponse.json({ enabledLanguages, defaultLanguage: 'English' });
}



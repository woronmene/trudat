import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// Store active languages and per-language settings
const LANGS_KEY = 'i18n_active_languages'; // JSON string array of codes
const COUNTRIES_KEY = 'i18n_countries'; // JSON string array
const TRANSLATIONS_PREFIX = 'i18n_translation_'; // key per language code, JSON map of key->text

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'I18N_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const langs = await prisma.systemSettings.findUnique({ where: { key: LANGS_KEY } });
  const countries = await prisma.systemSettings.findUnique({ where: { key: COUNTRIES_KEY } });
  await writeAudit({ adminId: admin.id, action: 'I18N_GET', outcome: 'SUCCESS' });
  return NextResponse.json({
    languages: langs?.value ? JSON.parse(langs.value) : [],
    countries: countries?.value ? JSON.parse(countries.value) : [],
  });
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'I18N_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const payload = await req.json();
  const languages = Array.isArray(payload.languages) ? payload.languages.map((s: any) => String(s)) : [];
  const countries = Array.isArray(payload.countries) ? payload.countries.map((s: any) => String(s)) : [];
  const translations = payload.translations && typeof payload.translations === 'object' ? payload.translations : {};

  await prisma.systemSettings.upsert({
    where: { key: LANGS_KEY },
    update: { value: JSON.stringify(languages), updatedBy: admin.id },
    create: { key: LANGS_KEY, value: JSON.stringify(languages), isAdminOnly: true, updatedBy: admin.id },
  });
  await prisma.systemSettings.upsert({
    where: { key: COUNTRIES_KEY },
    update: { value: JSON.stringify(countries), updatedBy: admin.id },
    create: { key: COUNTRIES_KEY, value: JSON.stringify(countries), isAdminOnly: true, updatedBy: admin.id },
  });

  // translations: { en: { key: 'value' }, es: {...} }
  for (const [lang, map] of Object.entries(translations as Record<string, Record<string, string>>)) {
    await prisma.systemSettings.upsert({
      where: { key: `${TRANSLATIONS_PREFIX}${lang}` },
      update: { value: JSON.stringify(map), updatedBy: admin.id },
      create: { key: `${TRANSLATIONS_PREFIX}${lang}`, value: JSON.stringify(map), isAdminOnly: true, updatedBy: admin.id },
    });
  }

  await writeAudit({ adminId: admin.id, action: 'I18N_UPDATE', outcome: 'SUCCESS', req, metadata: { languagesCount: languages.length, countriesCount: countries.length } });
  return NextResponse.json({ success: true });
}



import { NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { ALL_LANGUAGE_OPTIONS } from '@/lib/languageConfig';

// ALL AVAILABLE LANGUAGES (master list) - from shared config
const ALL_AVAILABLE_LANGUAGES = ALL_LANGUAGE_OPTIONS.map(lang => lang.code);

export async function GET() {
  const { allowed } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json({
    availableLanguages: ALL_AVAILABLE_LANGUAGES,
    totalCount: ALL_AVAILABLE_LANGUAGES.length,
    description: 'Master list of all languages that can be enabled'
  });
}

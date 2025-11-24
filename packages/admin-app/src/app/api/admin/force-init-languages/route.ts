import { NextResponse } from 'next/server';
import { upsertSystemSetting } from '@/lib/mongo';
import { requireAnyRole } from '@/lib/admin-guards';

const ALL_LANGUAGES = [
  'English','Spanish','French','German','Chinese','Italian',
  'Portuguese','Russian','Japanese','Korean','Arabic','Hindi',
  'Hebrew','Pidgin','Swahili'
] as const;

export async function POST() {
  try {
    const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
    if (!allowed || !admin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Force save all languages to database
    await upsertSystemSetting(
      'enabled_languages',
      JSON.stringify(ALL_LANGUAGES),
      { 
        description: 'Languages enabled for the platform', 
        category: 'localization', 
        isAdminOnly: true, 
        updatedBy: admin.id 
      }
    );

    return NextResponse.json({
      success: true,
      message: 'All 15 languages initialized in database',
      languages: ALL_LANGUAGES
    });
    
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

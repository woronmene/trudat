import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { getCachedLegalContent, setCachedLegalContent, invalidateLegalContentCache } from '@/lib/redis';
import { getConfigValue, upsertConfigValue } from '@/lib/mongo';
import { LegalPage, LanguageCode, normalizeLanguageCode, generateLegalContentKey, validateLegalContent } from '@trudat/shared';

const LEGAL_KEY_PREFIX = 'legal_page_'; // legal_page_terms_en, legal_page_privacy_es, etc.
const DEFAULT_LANG = 'en';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = (searchParams.get('page') as LegalPage | null) || 'terms-of-service';
  const langInput = searchParams.get('lang') || DEFAULT_LANG;
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'LegalAdmin']);
  
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'LEGAL_GET', outcome: 'FORBIDDEN', req, metadata: { page, lang: langInput } });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  // Normalize language code
  const lang = normalizeLanguageCode(langInput);
  const key = generateLegalContentKey(page, lang);
  
  try {
    // Try Redis cache first
    const cachedContent = await getCachedLegalContent(page, lang);
    if (cachedContent !== null) {
      await writeAudit({ adminId: admin.id, action: 'LEGAL_GET', outcome: 'SUCCESS', req, metadata: { page, lang, cached: true } });
      return NextResponse.json({ content: cachedContent });
    }

    // Read from database
    let content = (await getConfigValue(key)) || '';

    // Legacy fallback: attempt old keys if nothing found
    if (!content) {
      let legacyPageKey: string | null = null;
      if (page === 'terms-of-service') legacyPageKey = 'terms';
      if (page === 'privacy-policy') legacyPageKey = 'privacy';
      if (legacyPageKey) {
        const legacyKey = `${LEGAL_KEY_PREFIX}${legacyPageKey}_${lang}`;
        const legacySetting = await prisma.systemSettings.findUnique({ where: { key: legacyKey } }).catch(() => null);
        content = legacySetting?.value || '';
      }
    }
    
    // Cache the result for future requests
    if (content) {
      await setCachedLegalContent(page, lang, content);
    }
    
    await writeAudit({ adminId: admin.id, action: 'LEGAL_GET', outcome: 'SUCCESS', req, metadata: { page, lang } });
    return NextResponse.json({ content });
  } catch (error) {
    console.error('Database error in legal GET:', error);
    await writeAudit({ adminId: admin.id, action: 'LEGAL_GET', outcome: 'ERROR', req, metadata: { page, lang, error: String(error) } });
    return NextResponse.json({ content: '' }); // Return empty content instead of error
  }
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'LegalAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'LEGAL_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  const body = await req.json();
  const page = String(body.page || 'terms-of-service') as LegalPage;
  const langInput = String(body.lang || DEFAULT_LANG);
  const content = String(body.content || '');
  
  // Normalize language code
  const lang = normalizeLanguageCode(langInput);
  const key = generateLegalContentKey(page, lang);
  
  // Validate content
  const validation = validateLegalContent(content);
  if (!validation.isValid) {
    await writeAudit({ adminId: admin.id, action: 'LEGAL_UPDATE', outcome: 'ERROR', req, metadata: { page, lang, errors: validation.errors } });
    return NextResponse.json({ 
      error: 'Invalid content', 
      details: validation.errors 
    }, { status: 400 });
  }
  
  try {
    // Load previous content for versioning
    const previousContent = (await getConfigValue(key)) || '';

    // Save new content
    await upsertConfigValue(key, content, `Legal content for ${page} in ${lang}`);
    
    // Invalidate Redis cache for this specific page/lang combination
    await invalidateLegalContentCache(page, lang);
    
    // Update cache with new content
    await setCachedLegalContent(page, lang, content);

    // Append version entry if prior content existed and changed
    try {
      if (previousContent && previousContent !== content) {
        const versionsKey = `legal_versions_${page}_${lang}`;
        const existing = await prisma.adminSetting.findUnique({ where: { key: versionsKey } });
        const list = existing?.value ? JSON.parse(existing.value) : [];
        const entry = {
          savedAt: new Date().toISOString(),
          adminId: admin.id,
          page,
          lang,
          content: previousContent
        };
        const next = [entry, ...list].slice(0, 50); // keep last 50
        await prisma.adminSetting.upsert({
          where: { key: versionsKey },
          create: { key: versionsKey, value: JSON.stringify(next) },
          update: { value: JSON.stringify(next) }
        });
      }
    } catch (e) {
      console.error('Failed to append legal version', e);
    }
    
    await writeAudit({ adminId: admin.id, action: 'LEGAL_UPDATE', outcome: 'SUCCESS', req, metadata: { page, lang, contentLength: content.length } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Database error in legal PUT:', error);
    await writeAudit({ adminId: admin.id, action: 'LEGAL_UPDATE', outcome: 'ERROR', req, metadata: { page, lang, error: String(error) } });
    return NextResponse.json({ error: 'Failed to save content' }, { status: 500 });
  }
}



import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
import { getCachedContent, setCachedContent, invalidateCache } from '@/lib/redis';

const SUBSCRIPTION_KEY_PREFIX = 'subscription_benefits_'; // subscription_benefits_en, subscription_benefits_es, etc.
const DEFAULT_LANG = 'en';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lang = (searchParams.get('lang') || DEFAULT_LANG).toLowerCase();
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'SUBSCRIPTION_BENEFITS_GET', outcome: 'FORBIDDEN', req, metadata: { lang } });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  const key = `${SUBSCRIPTION_KEY_PREFIX}${lang}`;
  
  try {
    // Try Redis cache first
    const cacheKey = `subscription_benefits:${lang}`;
    const cachedContent = await getCachedContent(cacheKey);
    if (cachedContent !== null) {
      await writeAudit({ adminId: admin.id, action: 'SUBSCRIPTION_BENEFITS_GET', outcome: 'SUCCESS', req, metadata: { lang, cached: true } });
      return NextResponse.json({ content: cachedContent });
    }

    // Fallback to database
    const setting = await prisma.systemSettings.findUnique({ where: { key } }).catch(() => null);
    const content = setting?.value || '';
    
    // Cache the result for future requests
    if (content) {
      await setCachedContent(cacheKey, content, 24 * 60 * 60); // 24 hours TTL
    }
    
    await writeAudit({ adminId: admin.id, action: 'SUBSCRIPTION_BENEFITS_GET', outcome: 'SUCCESS', req, metadata: { lang } });
    return NextResponse.json({ content });
  } catch (error) {
    console.error('Database error in subscription benefits GET:', error);
    await writeAudit({ adminId: admin.id, action: 'SUBSCRIPTION_BENEFITS_GET', outcome: 'ERROR', req, metadata: { lang, error: String(error) } });
    return NextResponse.json({ content: '' }); // Return empty content instead of error
  }
}

export async function PUT(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'SUBSCRIPTION_BENEFITS_UPDATE', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  
  const body = await req.json();
  const lang = String(body.lang || DEFAULT_LANG).toLowerCase();
  const content = String(body.content || '');
  const key = `${SUBSCRIPTION_KEY_PREFIX}${lang}`;
  
  try {
    await prisma.systemSettings.upsert({
      where: { key },
      update: { value: content, description: `Subscription benefits content in ${lang}`, isPublic: false },
      create: { key, value: content, description: `Subscription benefits content in ${lang}`, isPublic: false },
    });
    
    // Invalidate Redis cache for this specific language
    const cacheKey = `subscription_benefits:${lang}`;
    await invalidateCache(cacheKey);
    
    // Update cache with new content
    await setCachedContent(cacheKey, content, 24 * 60 * 60); // 24 hours TTL
    
    await writeAudit({ adminId: admin.id, action: 'SUBSCRIPTION_BENEFITS_UPDATE', outcome: 'SUCCESS', req, metadata: { lang, contentLength: content.length } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Database error in subscription benefits PUT:', error);
    await writeAudit({ adminId: admin.id, action: 'SUBSCRIPTION_BENEFITS_UPDATE', outcome: 'ERROR', req, metadata: { lang, error: String(error) } });
    return NextResponse.json({ error: 'Failed to save content' }, { status: 500 });
  }
}

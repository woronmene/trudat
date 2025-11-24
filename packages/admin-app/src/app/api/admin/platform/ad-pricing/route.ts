import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import prisma from '@/lib/prisma';

async function getSetting(key: string, fallback: string): Promise<string> {
  try {
    const setting = await prisma.systemSettings.findFirst({ where: { key } });
    return setting?.value ?? fallback;
  } catch {
    return fallback;
  }
}

async function setSetting(key: string, value: string): Promise<void> {
  await prisma.systemSettings.upsert({
    where: { key },
    update: { value },
    create: { key, value, description: `Ad pricing setting for ${key}`, category: 'ads' }
  });
}

export async function GET(_request: NextRequest) {
  try {
    await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
    
    const currency = await getSetting('ads_currency', 'USD');
    const homepage = parseFloat(await getSetting('ads_cpm_homepage', '5'));
    const search = parseFloat(await getSetting('ads_cpm_search', '4'));
    const testimonials = parseFloat(await getSetting('ads_cpm_testimonials', '3'));

    return NextResponse.json({
      currency,
      cpm: { homepage, search, testimonials },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
    
    const body = await request.json();
    const { currency, cpm } = body;

    if (!currency || !cpm || typeof cpm.homepage !== 'number' || typeof cpm.search !== 'number' || typeof cpm.testimonials !== 'number') {
      return NextResponse.json({ error: 'Invalid pricing data' }, { status: 400 });
    }

    await setSetting('ads_currency', currency);
    await setSetting('ads_cpm_homepage', cpm.homepage.toString());
    await setSetting('ads_cpm_search', cpm.search.toString());
    await setSetting('ads_cpm_testimonials', cpm.testimonials.toString());

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

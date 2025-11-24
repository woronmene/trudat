import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSafeServerSession } from '@/lib/safe-session';

export async function POST(request: NextRequest) {
  const session = await getSafeServerSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const form = await request.formData();
  const placementsRaw = form.getAll('placements') as string[];
  const placements = (placementsRaw.length ? placementsRaw : ['homepage']).map(p => String(p));
  const impressions = parseInt(String(form.get('impressions') || '10000'), 10);
  const linkUrl = String(form.get('linkUrl') || '');
  const title = String(form.get('title') || 'User Ad');
  const file = form.get('file') as unknown as File | null;

  if (!file) {
    return NextResponse.json({ error: 'Missing banner file' }, { status: 400 });
  }

  // Validate linkUrl only if provided
  if (linkUrl && !/^https?:\/\//i.test(linkUrl)) {
    return NextResponse.json({ error: 'Invalid link URL' }, { status: 400 });
  }

  // NOTE: For MVP we store locally; production will move to S3 via admin setting
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  // Store file under /public/uploads/ads
  const filename = `${Date.now()}-${(file as any).name?.replace(/[^a-zA-Z0-9.\-]/g, '_') || 'banner.jpg'}`;
  const relativePath = `/uploads/ads/${filename}`;

  // Compute estimated amount from pricing
  async function getSetting(key: string, fallback: string): Promise<string> {
    try {
      const setting = await prisma.systemSettings.findFirst({ where: { key } });
      return setting?.value ?? fallback;
    } catch {
      return fallback;
    }
  }
  const currency = await getSetting('ads_currency', 'USD');
  const cpm_home = parseFloat(await getSetting('ads_cpm_homepage', '5'));
  const cpm_search = parseFloat(await getSetting('ads_cpm_search', '4'));
  const cpm_test = parseFloat(await getSetting('ads_cpm_testimonials', '3'));
  const sumCpm = placements.reduce((sum, p) => {
    if (p === 'homepage') return sum + cpm_home;
    if (p === 'search') return sum + cpm_search;
    if (p === 'testimonials') return sum + cpm_test;
    return sum;
  }, 0);
  const amount = Math.max(0, Math.round((impressions / 1000) * sumCpm * 100) / 100);

  // Persist BannerAd in DB
  const created = await prisma.bannerAd.create({
    data: {
      title,
      description: placements.join(','),
      imageUrl: relativePath,
      linkUrl: linkUrl || null, // Store null if empty
      adType: 'paid',
      status: 'draft',
      priority: 1,
      startDate: new Date(),
      endDate: null,
      impressions: 0,
      clicks: 0,
      ctr: 0,
      geoRegions: [],
      userLevels: [],
      isGlobal: true,
      userId: session.user.id,
      paymentStatus: 'pending',
      amount,
      currency,
    },
  });

  // Write the file into public folder (Next can serve it). In production, we will upload to S3.
  const fs = await import('fs/promises');
  const path = await import('path');
  const adsDir = path.join(process.cwd(), 'public', 'uploads', 'ads');
  await fs.mkdir(adsDir, { recursive: true });
  await fs.writeFile(path.join(adsDir, filename), buffer);

  return NextResponse.json({ id: created.id, imageUrl: created.imageUrl, status: created.status });
}



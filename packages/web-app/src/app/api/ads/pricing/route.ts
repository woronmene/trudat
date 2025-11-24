import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

type PricingResponse = {
  currency: string;
  cpm: {
    homepage: number;
    search: number;
    testimonials: number;
  };
};

async function getSetting(key: string, fallback: string): Promise<string> {
  try {
    const setting = await prisma.systemSettings.findFirst({ where: { key } });
    return setting?.value ?? fallback;
  } catch {
    return fallback;
  }
}

export async function GET(_request: NextRequest) {
  const currency = await getSetting('ads_currency', 'USD');
  const homepage = parseFloat(await getSetting('ads_cpm_homepage', '0.5')); // $0.5 CPM default
  const search = parseFloat(await getSetting('ads_cpm_search', '0.7'));
  const testimonials = parseFloat(await getSetting('ads_cpm_testimonials', '0.6'));

  const data: PricingResponse = {
    currency,
    cpm: { homepage, search, testimonials },
  };

  return NextResponse.json(data);
}



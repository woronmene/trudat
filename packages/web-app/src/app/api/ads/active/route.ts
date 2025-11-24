import { NextRequest, NextResponse } from 'next/server';
import { getActiveAds } from '@/lib/ads';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userLevel = searchParams.get('userLevel') || 'bronze';
    const geoRegion = searchParams.get('geoRegion') || 'US';

    const ads = await getActiveAds(userLevel, geoRegion);

    return NextResponse.json({ ads });
  } catch (error) {
    console.error('Error fetching active ads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { trackAdImpression } from '@/lib/ads';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { adId } = body;

    if (!adId) {
      return NextResponse.json({ error: 'Ad ID is required' }, { status: 400 });
    }

    await trackAdImpression(adId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking ad impression:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

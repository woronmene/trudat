import { NextRequest, NextResponse } from 'next/server';
import { trackAdClick } from '@/lib/ads';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { adId } = body;

    if (!adId) {
      return NextResponse.json({ error: 'Ad ID is required' }, { status: 400 });
    }

    await trackAdClick(adId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error tracking ad click:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

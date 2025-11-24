import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Get current tagline and subtitle selections from systemSettings
    const [taglineSetting, subtitleSetting] = await Promise.all([
      prisma.systemSettings.findUnique({ where: { key: 'current_tagline' } }),
      prisma.systemSettings.findUnique({ where: { key: 'current_subtitle' } })
    ]);

    const currentTagline = taglineSetting?.value || 'beyond-polls-more-than-words';
    const currentSubtitle = subtitleSetting?.value || 'transforming-insights-impact';

    return NextResponse.json({
      showStarRating: true,
      current_tagline: currentTagline,
      current_subtitle: currentSubtitle
    });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({
      showStarRating: true,
      current_tagline: 'beyond-polls-more-than-words',
      current_subtitle: 'transforming-insights-impact'
    });
  }
} 
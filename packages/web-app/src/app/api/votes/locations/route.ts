import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!['GOLD', 'PLATINUM'].includes(session.user.userLevel)) {
      return NextResponse.json(
        { error: 'Upgrade to Gold or Platinum to access this feature' },
        { status: 403 }
      );
    }

    // Get all votes with location data
    const votes = await prisma.vote.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null }
      },
      select: {
        latitude: true,
        longitude: true,
        optionId: true
      }
    });

    // Group votes by location and count them (rounded to prevent exact location tracking)
    const locationMap = new Map<string, { lat: number; lng: number; count: number }>();
    
    votes.forEach(vote => {
      // Round coordinates to prevent exact location tracking
      const roundedLat = Math.round(vote.latitude! * 100) / 100;
      const roundedLng = Math.round(vote.longitude! * 100) / 100;
      const key = `${roundedLat},${roundedLng}`;
      
      const existing = locationMap.get(key);
      
      if (existing) {
        existing.count++;
      } else {
        locationMap.set(key, {
          lat: roundedLat,
          lng: roundedLng,
          count: 1
        });
      }
    });

    return NextResponse.json(Array.from(locationMap.values()));
  } catch (error) {
    console.error('Error fetching vote locations:', error);
    return NextResponse.json(
      { error: 'Failed to fetch vote locations' },
      { status: 500 }
    );
  }
} 
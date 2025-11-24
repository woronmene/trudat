import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';

export async function GET(req: NextRequest) {
  const { allowed } = await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  const limitStr = searchParams.get('limit') || '100';
  const limit = Math.min(500, Math.max(1, parseInt(limitStr)));
  if (!userId) return NextResponse.json({ error: 'Missing userId' }, { status: 400 });

  const votes = await prisma.vote.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      voteLocation: true,
      poll: { select: { title: true } }
    }
  });

  const path = votes.filter(v => v.voteLocation).map(v => ({
    userId,
    location: `${v.voteLocation!.latitude},${v.voteLocation!.longitude}`,
    latitude: v.voteLocation!.latitude,
    longitude: v.voteLocation!.longitude,
    timestamp: v.createdAt,
    pollId: v.pollNumber,
    pollTitle: v.poll?.title || ''
  }));

  return NextResponse.json(path);
}



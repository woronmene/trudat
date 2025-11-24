import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';

export async function GET(req: NextRequest) {
  const { allowed } = await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  const dateStr = searchParams.get('date');
  if (!userId || !dateStr) return NextResponse.json({ error: 'Missing userId or date' }, { status: 400 });

  const date = new Date(dateStr);

  const lastVote = await prisma.vote.findFirst({
    where: { userId, createdAt: { lte: date } },
    orderBy: { createdAt: 'desc' },
    include: {
      voteLocation: true,
      poll: { select: { title: true, secureHash: true } }
    }
  });

  if (!lastVote || !lastVote.voteLocation) return NextResponse.json(null);

  return NextResponse.json({
    userId,
    location: `${lastVote.voteLocation.latitude},${lastVote.voteLocation.longitude}`,
    latitude: lastVote.voteLocation.latitude,
    longitude: lastVote.voteLocation.longitude,
    timestamp: lastVote.createdAt,
    pollId: lastVote.poll?.secureHash,
    pollTitle: lastVote.poll?.title || ''
  });
}



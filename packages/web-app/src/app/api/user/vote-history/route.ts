import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const votes = await prisma.vote.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
      include: {
        option: { select: { id: true, text: true, pollNumber: true } },
        poll: { select: { id: true, secureHash: true, title: true } },
      },
      take: 200
    });

    const items = votes.map(v => ({
      id: v.id,
      pollNumber: v.poll?.secureHash || v.option?.pollNumber || '',
      pollTitle: v.poll?.title || '',
      optionText: v.option?.text || '',
      createdAt: v.createdAt
    }));

    return NextResponse.json({ items });
  } catch (e) {
    return NextResponse.json({ error: 'Failed to load' }, { status: 500 });
  }
}



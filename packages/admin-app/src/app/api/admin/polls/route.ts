import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
  if (!allowed || !admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const polls = await prisma.poll.findMany({
    select: {
      id: true,
      secureHash: true,
      title: true,
      options: {
        select: { id: true, text: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  const result = polls.map(p => ({
    id: p.id,
    pollNumber: p.secureHash,
    title: p.title,
    options: p.options
  }));

  return NextResponse.json(result);
}



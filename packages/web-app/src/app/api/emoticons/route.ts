import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const emoticons = await prisma.emoticon.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({ emoticons });
  } catch (error) {
    console.error('Error fetching emoticons:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
} 
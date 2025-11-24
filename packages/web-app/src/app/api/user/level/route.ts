import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ level: null }, { status: 200 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { userLevel: true }
    });

    return NextResponse.json({ level: user?.userLevel ?? null });
  } catch (error) {
    console.error('Error fetching user level:', error);
    return NextResponse.json({ level: null }, { status: 200 });
  }
} 
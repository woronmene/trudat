import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pollNumber: string }> }
) {
  // Immediately reject any vote attempts from web app
  return NextResponse.json(
    { 
      error: 'Voting is only available through the mobile app',
      requiresMobileApp: true
    },
    { status: 403 }
  );
} 
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const settings = await prisma.settings.findFirst();
    
    if (!settings) {
      return NextResponse.json({ editTimeLimit: 5 }, { status: 200 }); // Default 5 minutes
    }

    return NextResponse.json({ editTimeLimit: settings.commentEditTimeLimit }, { status: 200 });
  } catch (error) {
    console.error('Error fetching comment edit time limit:', error);
    return NextResponse.json({ error: 'Failed to fetch comment edit time limit' }, { status: 500 });
  }
} 
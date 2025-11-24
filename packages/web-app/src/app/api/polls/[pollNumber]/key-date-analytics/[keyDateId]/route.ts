import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(
  request: Request,
  context: any
) {
  try {
    const { pollNumber, keyDateId } = context.params;
    // Fetch the analytics for this key date
    const analytics = await prisma.keyDateAnalytics.findUnique({
      where: { keyDateId },
    });
    if (!analytics) {
      return NextResponse.json({ error: 'No analytics found for this key date' }, { status: 404 });
    }
    return NextResponse.json({ analytics });
  } catch (error) {
    console.error('Error fetching key date analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch key date analytics' }, { status: 500 });
  }
} 
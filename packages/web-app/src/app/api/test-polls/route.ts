import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const polls = await prisma.poll.findMany({
      take: 10,
      include: {
        user: {
          select: {
            name: true
          }
        }
      }
    });
    
    return NextResponse.json({ 
      success: true, 
      polls,
      count: polls.length
    });
  } catch (error) {
    console.error('Error fetching polls:', error);
    
    return NextResponse.json({ 
      success: false, 
      message: 'Error fetching polls',
      error: error instanceof Error ? error.message : String(error)
    }, { status: 500 });
  }
} 
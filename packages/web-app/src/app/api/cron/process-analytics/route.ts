import { NextResponse } from 'next/server';
import { batchProcessAnalytics } from '@/lib/vote-analytics-integration';

export async function POST(request: Request) {
  try {
    // Verify the request is from our cron service
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get cron run times from system settings (default: 6 AM and 6 PM)
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Default analytics run times: 6 AM and 6 PM
    const firstRunTime = '06:00';
    const secondRunTime = '18:00';
    
    if (currentTime !== firstRunTime && currentTime !== secondRunTime) {
      return NextResponse.json({ 
        success: true,
        message: 'Not time to run analytics processing yet',
        currentTime,
        firstRunTime,
        secondRunTime
      });
    }
    // Process analytics for all polls
    await batchProcessAnalytics();
    return NextResponse.json({ 
      success: true, 
      message: 'Analytics processing completed successfully',
      timestamp: now.toISOString()
    });
  } catch (error) {
    console.error('Error in analytics processing cron job:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process analytics',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 
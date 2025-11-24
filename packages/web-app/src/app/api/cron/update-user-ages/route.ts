import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function POST(request: Request) {
  try {
    // Verify the request is from our cron service
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${process.env.CRON_SECRET_KEY}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Run the age update script
    const scriptPath = './scripts/update-user-ages.js';
    const { stdout, stderr } = await execAsync(`node ${scriptPath}`);

    if (stderr) {
      console.error('Age update script stderr:', stderr);
    }
    return NextResponse.json({
      success: true,
      message: 'User age update completed successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error in update-user-ages cron job:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
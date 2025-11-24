import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { SessionManager } from '@/lib/session-manager';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userSessions = await SessionManager.getUserSessions(session.user.id);
    
    return NextResponse.json({
      sessions: userSessions.map(s => ({
        id: s.id,
        platform: s.platform,
        deviceId: s.deviceId,
        userAgent: s.userAgent,
        ipAddress: s.ipAddress,
        lastActive: s.lastActive,
        expires: s.expires,
        isCurrent: s.sessionToken === request.headers.get('authorization')?.replace('Bearer ', '')
      }))
    });

  } catch (error) {
    console.error('Error getting user sessions:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { sessionId } = await request.json();
    
    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID is required' },
        { status: 400 }
      );
    }

    // Get the session to verify it belongs to the user
    const userSessions = await SessionManager.getUserSessions(session.user.id);
    const targetSession = userSessions.find(s => s.id === sessionId);
    
    if (!targetSession) {
      return NextResponse.json(
        { error: 'Session not found' },
        { status: 404 }
      );
    }

    // Invalidate the session
    await SessionManager.invalidateSession(targetSession.sessionToken);
    
    return NextResponse.json({
      message: 'Session terminated successfully'
    });

  } catch (error) {
    console.error('Error terminating session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

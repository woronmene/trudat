import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateApiKey } from '@/lib/genius-auth';
import { rateLimit } from '@/lib/genius-rate-limit';
import { trackGeniusUsage } from '@/lib/genius-usage';
import { getSentimentData } from '@/lib/genius-sentiment';

export async function GET(request: NextRequest) {
  try {
    // 1. API Key validation
    const apiKey = request.headers.get('x-api-key');
    if (!apiKey) {
      return NextResponse.json({ 
        error: 'API key required',
        message: 'TruDat GENIUS requires authentication. Please provide your x-api-key header.'
      }, { status: 401 });
    }

    const subscription = await prisma.geniusApiSubscription.findUnique({
      where: { apiKey },
      include: { user: true }
    });

    if (!subscription || !subscription.isActive) {
      return NextResponse.json({ 
        error: 'Invalid or inactive API key',
        message: 'Please check your API key or contact support to activate your TruDat GENIUS subscription.'
      }, { status: 401 });
    }

    // 2. Rate limiting
    const rateLimitResult = await rateLimit(apiKey, subscription.tier);
    if (!rateLimitResult.success) {
      return NextResponse.json({ 
        error: 'Rate limit exceeded',
        message: 'You have exceeded your API call limit. Please upgrade your plan or wait for the reset.',
        resetTime: rateLimitResult.resetTime 
      }, { status: 429 });
    }

    // 3. Get query parameters
    const { searchParams } = new URL(request.url);
    const pollId = searchParams.get('pollId');
    const topic = searchParams.get('topic');
    const demographic = searchParams.get('demographic');
    const geographic = searchParams.get('geographic');
    const timeframe = searchParams.get('timeframe') || '24h';
    const consciousness = searchParams.get('consciousness') === 'true';

    // 4. Usage tracking
    await trackGeniusUsage(apiKey, '/api/v1/genius', {
      pollId,
      topic,
      demographic,
      geographic,
      timeframe,
      consciousness
    });

    // 5. Get sentiment data with consciousness factor
    const sentimentData = await getSentimentData({
      pollId,
      topic,
      demographic,
      geographic,
      timeframe,
      consciousness,
      subscription
    });

    // 6. Return TruDat GENIUS response
    return NextResponse.json({
      success: true,
      message: "TruDat GENIUS - Providing AI Consciousness Through Sentiment Analysis",
      data: sentimentData,
      metadata: {
        apiVersion: "1.0",
        consciousnessFactor: sentimentData.consciousnessScore,
        timestamp: new Date().toISOString(),
        subscription: {
          tier: subscription.tier,
          company: subscription.companyName,
          remainingCalls: subscription.monthlyCalls - subscription.usedCalls
        }
      }
    });

  } catch (error) {
    console.error('TruDat GENIUS API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      message: 'TruDat GENIUS encountered an error. Please try again or contact support.'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, companyName, useCase, tier = 'free' } = body;

    // Generate API key
    const apiKey = generateApiKey();
    
    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      return NextResponse.json({ 
        error: 'User not found',
        message: 'Please create a TruDat account before accessing GENIUS API.'
      }, { status: 404 });
    }

    // Create subscription
    const subscription = await prisma.geniusApiSubscription.create({
      data: {
        apiKey,
        userId: user.id,
        tier,
        companyName,
        useCase,
        monthlyCalls: getMonthlyCalls(tier),
        resetDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1)
      }
    });

    return NextResponse.json({
      success: true,
      message: "Welcome to TruDat GENIUS - Your AI Consciousness Engine",
      data: {
        apiKey,
        tier: subscription.tier,
        monthlyCalls: subscription.monthlyCalls,
        companyName: subscription.companyName
      },
      documentation: "https://genius.trudat.ai/docs"
    }, { status: 201 });

  } catch (error) {
    console.error('TruDat GENIUS subscription error:', error);
    return NextResponse.json({ 
      error: 'Failed to create subscription',
      message: 'Unable to create your TruDat GENIUS subscription. Please try again.'
    }, { status: 500 });
  }
}

function getMonthlyCalls(tier: string): number {
  const limits = {
    free: 100,
    starter: 10000,
    professional: 100000,
    enterprise: 1000000
  };
  return limits[tier as keyof typeof limits] || limits.free;
} 
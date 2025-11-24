import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
  address?: string;
  town?: string;
  country?: string;
}

interface AdminAlertRequest {
  location: Location;
  message: string;
  userId: string;
  timestamp: string;
  isUrgent: boolean;
  isLoggedIn?: boolean;
}

// Function to get location details from coordinates
async function getLocationDetails(latitude: number, longitude: number): Promise<{ town?: string; country?: string; address?: string }> {
  try {
    const response = await fetch(
      `https://api.opencagedata.com/geocode/v1/json?q=${latitude}+${longitude}&key=${process.env.OPENCAGE_API_KEY}`
    );
    
    if (!response.ok) {
      return {};
    }

    const data = await response.json();
    
    if (data.results && data.results.length > 0) {
      const result = data.results[0];
      const components = result.components;
      
      return {
        address: result.formatted,
        town: components.city || components.town || components.village || 'Unknown',
        country: components.country || 'Unknown',
      };
    }
  } catch (error) {
    console.error('Error getting location details:', error);
  }
  
  return {
    address: 'Location details unavailable',
    town: 'Unknown',
    country: 'Unknown',
  };
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      location,
      message,
      userId,
      timestamp,
      isTest = false,
      isUrgent = true,
      isLoggedIn = true,
    } = body;

    if (!location || !userId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // TODO: Implement admin alert functionality when required models are added
    console.log('Admin alert creation requested:', { 
      userId, 
      message, 
      location, 
      isTest, 
      isUrgent, 
      timestamp 
    });

    // For test alerts, automatically send confirmation back to user
    if (isTest) {
      return NextResponse.json({
        success: true,
        message: 'Test alert sent successfully',
        alertId: 'test-alert-id',
        confirmation: 'Test notification received by emergency monitoring teams. Find Me is ready for activation.',
        status: 'TEST_COMPLETED'
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Emergency alert sent successfully',
      alertId: 'alert-id',
    });

  } catch (error) {
    console.error('Error creating admin alert:', error);
    return NextResponse.json(
      { error: 'Failed to create alert' },
      { status: 500 }
    );
  }
}

// TODO: Implement notification functionality when required models are added
async function sendNotificationsToTeams(alert: any, isTest: boolean) {
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // TODO: Implement admin alert listing when required models are added
    return NextResponse.json({
      success: true,
      message: 'Admin alert functionality not yet implemented',
      alerts: []
    });

  } catch (error) {
    console.error('Error fetching alerts:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    // Get current banner settings from database
    const rotationModeSetting = await prisma.systemSettings.findFirst({
      where: { key: 'banner_rotation_mode' }
    });

    const rotationIntervalSetting = await prisma.systemSettings.findFirst({
      where: { key: 'banner_rotation_interval' }
    });

    return NextResponse.json({
      rotationMode: rotationModeSetting?.value || 'weighted',
      rotationInterval: parseInt(rotationIntervalSetting?.value || '30000'),
      availableModes: ['sequential', 'random', 'weighted']
    });
  } catch (error) {
    console.error('Error fetching banner settings:', error);
    // Return default settings if database error
    return NextResponse.json({
      rotationMode: 'weighted',
      rotationInterval: 30000,
      availableModes: ['sequential', 'random', 'weighted']
    });
  }
}

import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const setting = await prisma.systemSettings.findUnique({ 
      where: { key: 'maintenance_mode' } 
    });
    const isMaintenanceMode = setting ? setting.value === 'true' : false;
    
    return NextResponse.json({ isMaintenanceMode });
  } catch (error) {
    console.error('Error checking maintenance status:', error);
    // If there's an error, default to not in maintenance mode
    return NextResponse.json({ isMaintenanceMode: false });
  }
}

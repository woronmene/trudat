import { NextResponse } from 'next/server';
import { FEATURE_FLAGS, DEFAULT_FEATURE_FLAGS } from '@trudat/shared';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Get feature flags from database
    const dbFlags = await prisma.featureFlag.findMany({
      select: {
        name: true,
        isEnabled: true,
      }
    });

    // Create a map of database flags
    const dbFlagsMap = new Map(dbFlags.map(flag => [flag.name, flag.isEnabled]));

    // Merge with default flags, prioritizing database values
    const featureFlags = { ...DEFAULT_FEATURE_FLAGS };
    
    // Override with database values if they exist
    Object.keys(FEATURE_FLAGS).forEach(flagKey => {
      const flagName = FEATURE_FLAGS[flagKey as keyof typeof FEATURE_FLAGS];
      if (dbFlagsMap.has(flagName)) {
        featureFlags[flagName] = dbFlagsMap.get(flagName)!;
      }
    });

    // Convert to the format expected by the frontend
    const response: Record<string, { enabled: boolean }> = {};
    
    Object.entries(featureFlags).forEach(([key, value]) => {
      response[key] = { enabled: value };
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching feature flags:', error);
    // Return default flags on error
    const response: Record<string, { enabled: boolean }> = {};
    Object.entries(DEFAULT_FEATURE_FLAGS).forEach(([key, value]) => {
      response[key] = { enabled: value };
    });
    return NextResponse.json(response);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { FEATURE_FLAGS, DEFAULT_FEATURE_FLAGS } from '@trudat/shared';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const flagName = searchParams.get('name');

    if (flagName) {
      // Get specific feature flag
      const flag = await prisma.featureFlag.findUnique({
        where: { name: flagName }
      });
      
      return NextResponse.json({ 
        enabled: flag?.isEnabled ?? false,
        rolloutPercentage: flag?.rolloutPercentage ?? 100,
        targetUsers: flag?.targetUsers ?? []
      });
    } else {
      // Get all feature flags (enabled and disabled)
      const dbFlags = await prisma.featureFlag.findMany({
        select: {
          name: true,
          isEnabled: true,
          rolloutPercentage: true,
          targetUsers: true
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
    }
  } catch (error) {
    console.error('Error fetching feature flags:', error);
    return NextResponse.json({ error: 'Failed to fetch feature flags' }, { status: 500 });
  }
}

import prisma from './prisma';

export interface FeatureFlag {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const FEATURE_FLAGS = {
  THREE_X_THREE_STAR_PLAY: 'three_x_three_star_play',
  HEATMAP: 'heatmap',
} as const;

export async function getFeatureFlag(flagName: string): Promise<boolean> {
  try {
    const flag = await prisma.featureFlag.findUnique({
      where: { name: flagName },
    });
    return flag?.isEnabled ?? false;
  } catch (error) {
    console.error('Error fetching feature flag:', error);
    return false;
  }
}

export async function setFeatureFlag(flagName: string, enabled: boolean): Promise<void> {
  try {
    await prisma.featureFlag.upsert({
      where: { name: flagName },
      update: { isEnabled: enabled },
      create: {
        name: flagName,
        isEnabled: enabled
      },
    });
  } catch (error) {
    console.error('Error setting feature flag:', error);
    throw error;
  }
} 
import prisma from './prisma';
import { createAuditLog } from './admin-utils';

export interface SystemConfig {
  key: string;
  value: any;
  description?: string;
  type: 'string' | 'number' | 'boolean' | 'json';
  isPublic: boolean;
}

export interface FeatureFlag {
  name: string;
  description?: string;
  isEnabled: boolean;
  rolloutPercentage?: number;
  targetUsers?: string[];
}

export const getSystemConfig = async (key: string) => {
  const config = await prisma.systemConfig.findUnique({
    where: { key }
  });
  return config?.value;
};

export const setSystemConfig = async (
  adminId: string,
  config: SystemConfig,
  requestInfo: { ipAddress: string; userAgent: string }
) => {
  const updated = await prisma.systemConfig.upsert({
    where: { key: config.key },
    update: {
      value: config.value,
      description: config.description,
      type: config.type,
      isPublic: config.isPublic
    },
    create: config
  });

  await createAuditLog({
    adminId,
    action: 'CONFIG_UPDATE',
    resource: 'system_config',
    details: { key: config.key, value: config.value },
    ipAddress: requestInfo.ipAddress,
    userAgent: requestInfo.userAgent
  });

  return updated;
};

export const getFeatureFlag = async (name: string) => {
  const flag = await prisma.featureFlag.findUnique({
    where: { name }
  });
  return flag?.isEnabled ?? false;
};

export const setFeatureFlag = async (
  adminId: string,
  flag: FeatureFlag,
  requestInfo: { ipAddress: string; userAgent: string }
) => {
  const updated = await prisma.featureFlag.upsert({
    where: { name: flag.name },
    update: {
      description: flag.description,
      isEnabled: flag.isEnabled,
      rolloutPercentage: flag.rolloutPercentage,
      targetUsers: flag.targetUsers
    },
    create: flag
  });

  await createAuditLog({
    adminId,
    action: 'FEATURE_FLAG_UPDATE',
    resource: 'feature_flags',
    details: { name: flag.name, isEnabled: flag.isEnabled },
    ipAddress: requestInfo.ipAddress,
    userAgent: requestInfo.userAgent
  });

  return updated;
};

export const getPublicConfig = async () => {
  const configs = await prisma.systemConfig.findMany({
    where: { isPublic: true },
    select: { key: true, value: true }
  });

  return Object.fromEntries(
    configs.map(config => [config.key, config.value])
  );
};

export const validateConfigValue = (value: any, type: SystemConfig['type']) => {
  switch (type) {
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && !isNaN(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'json':
      try {
        JSON.parse(JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    default:
      return false;
  }
}; 
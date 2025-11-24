import type { Poll } from './poll';
import type { UserLevel } from './user';

export interface BarChartConsoleProps {
  poll: Poll;
  userLevel?: UserLevel;
  onLike: () => void;
  onDislike: () => void;
  onSubscribe: () => void;
  onShare: () => void;
  onQrCode: () => void;
  onTimeBar: () => void;
  onTrendAnalysis: () => void;
  onHeatMap: () => void;
  onAdvancedAnalytics: () => void;
  onDiscuss: () => void;
  hasForumAccess: boolean;
  hasTimeBarData: boolean;
  onToggleFullscreen: () => void;
  isFullscreen: boolean;
}

export interface ConsoleFeature {
  feature: string;
  icon: string;
  onClick: () => void;
  tooltip: string;
  disabled?: boolean;
}

export interface ConsoleFeatureGroup {
  title: string;
  features: ConsoleFeature[];
}

export const LEVEL_REQUIREMENTS = {
  BRONZE: ['like', 'dislike', 'share', 'qrCode'],
  SILVER: ['subscribe', 'timeBar', 'discuss'],
  GOLD: ['trendAnalysis', 'heatMap'],
  PLATINUM: ['advancedAnalytics'],
} as const;

export type FeatureKey = keyof typeof LEVEL_REQUIREMENTS; 
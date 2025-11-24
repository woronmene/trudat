export interface AdImpression {
  id: string;
  impressionType: string;
  viewedAt: Date;
}

export interface AdUser {
  name: string;
  email: string;
}

export interface Ad {
  id: string;
  title: string;
  imageUrl: string;
  videoUrl: string | null;
  targetUrl: string | null;
  status: string;
  approvalStatus: string;
  startDate: Date;
  endDate: Date;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  adType: string;
  dimensions: Record<string, any>;
  platformRestrictions: string[];
  adImpressions: AdImpression[];
  user: AdUser;
} 
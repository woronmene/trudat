export interface PollWithStats {
  createdAt: Date;
  _count: {
    votes: number;
    comments: number;
    likes: number;
    dislikes: number;
  };
}

export interface QualityScoreBreakdown {
  total: number;
  breakdown: {
    voteStars: number;
    commentStar: number;
    highEngagementStar: number;
    likeDislikeStar: number;
    voteCount: number;
    commentCount: number;
    likeCount: number;
    dislikeCount: number;
    likeRatio: number;
    isHighEngagement: boolean;
  };
}

// Enhanced sharing types
export interface ShareData {
  shareTexts: {
    twitter: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    whatsapp: string;
  };
  shareUrls: {
    twitter: string;
    facebook: string;
    instagram: string;
    tiktok: string;
    linkedin: string;
    whatsapp: string;
    telegram: string;
    copy: string;
  };
  richPreview: {
    title: string;
    description: string;
    image: string;
    url: string;
  };
}

// Admin vote management types
export interface AdminVoteAssignment {
  userId: string;
  pollNumber: string;
  optionId: string;
  latitude: number;
  longitude: number;
  reason: string;
  adminId: string;
}

export interface VoteLocation {
  id: string;
  latitude: number;
  longitude: number;
  count: number;
  option: {
    text: string;
  };
}

// Real-time demographics types
export interface PollDemographics {
  id: string;
  pollNumber: string;
  optionId: string;
  maleCount: number;
  femaleCount: number;
  otherCount: number;
  under18Count: number;
  age18to24Count: number;
  age25to34Count: number;
  age35to44Count: number;
  age45to54Count: number;
  age55to64Count: number;
  age65PlusCount: number;
  createdAt: Date;
  updatedAt: Date;
  
  // DynamoDB compatibility fields
  dynamoDBId?: string; // For DynamoDB primary key
  ttl?: number; // For DynamoDB TTL
  migrationVersion?: string; // Track migration version
  lastMigrated?: string; // Last migration timestamp
}

export interface DemographicsData {
  pollNumber: string;
  options: {
    id: string;
    text: string;
    demographics: PollDemographics;
  }[];
  totalVoters: number;
  genderBreakdown: {
    male: number;
    female: number;
    other: number;
  };
  ageBreakdown: {
    under18: number;
    age18to24: number;
    age25to34: number;
    age35to44: number;
    age45to54: number;
    age55to64: number;
    age65Plus: number;
  };
  
  // DynamoDB compatibility fields
  migrationVersion?: string; // Track migration version
  lastMigrated?: string; // Last migration timestamp
  databaseType?: 'mongodb' | 'dynamodb'; // Current database type
}

// Enhanced marker types for gender breakdown system
export interface GenderBreakdown {
  male: number;
  female: number;
  other: number;
}

export interface OptionGenderBreakdown {
  id: string;
  text: string;
  color: string;
  votes: number;
  percentage: number;
  genderBreakdown?: GenderBreakdown;
}

export interface EnhancedMarkerData {
  type: string;
  label: string;
  date: string;
  priority: number;
  data: {
    totalVotes: number;
    uniqueVoters: number;
    optionBreakdown: OptionGenderBreakdown[];
    genderSummary?: GenderBreakdown & { total: number };
    lastCalculated: string;
  };
}

export interface EnhancedMarkers {
  [filterKey: string]: {
    milestones: EnhancedMarkerData[];
    metadata?: {
      lastUpdated?: string;
      calculationVersion?: string;
      pollCreatedAt?: string;
      hasLocationFilter?: boolean;
      hasGenderBreakdowns?: boolean;
      totalMilestones?: number;
    };
  };
}

export interface MarkerGenderBreakdown {
  markerId: string;
  timestamp: Date;
  totalVotes: number;
  optionBreakdown: OptionGenderBreakdown[];
  genderSummary: GenderBreakdown & { total: number };
  calculatedAt: Date;
}

export interface DemographicsUpdate {
  pollNumber: string;
  optionId: string;
  gender: 'male' | 'female' | 'other';
  ageGroup: 'under18' | 'age18to24' | 'age25to34' | 'age35to44' | 'age45to54' | 'age55to64' | 'age65Plus';
  action: 'add' | 'remove';
}

export interface VoteModeration {
  voteId: string;
  action: 'remove' | 'flag' | 'restore';
  reason: string;
  adminId: string;
}

// Social sharing types
export interface SocialPlatform {
  name: string;
  icon: string;
  color: string;
  textColor: string;
  description: string;
}

export const SOCIAL_PLATFORMS: Record<string, SocialPlatform> = {
  twitter: {
    name: 'Twitter',
    icon: '🐦',
    color: 'bg-blue-400 hover:bg-blue-500',
    textColor: 'text-white',
    description: 'Share with your Twitter followers'
  },
  facebook: {
    name: 'Facebook',
    icon: '📘',
    color: 'bg-blue-600 hover:bg-blue-700',
    textColor: 'text-white',
    description: 'Share with your Facebook friends'
  },
  instagram: {
    name: 'Instagram',
    icon: '📷',
    color: 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600',
    textColor: 'text-white',
    description: 'Share in your Instagram story'
  },
  tiktok: {
    name: 'TikTok',
    icon: '🎵',
    color: 'bg-black hover:bg-gray-800',
    textColor: 'text-white',
    description: 'Share with your TikTok audience'
  },
  linkedin: {
    name: 'LinkedIn',
    icon: '💼',
    color: 'bg-blue-700 hover:bg-blue-800',
    textColor: 'text-white',
    description: 'Share with your professional network'
  },
  whatsapp: {
    name: 'WhatsApp',
    icon: '💬',
    color: 'bg-green-500 hover:bg-green-600',
    textColor: 'text-white',
    description: 'Share with your WhatsApp contacts'
  },
  telegram: {
    name: 'Telegram',
    icon: '📱',
    color: 'bg-blue-500 hover:bg-blue-600',
    textColor: 'text-white',
    description: 'Share with your Telegram contacts'
  }
}; 
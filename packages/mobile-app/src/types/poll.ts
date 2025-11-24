export interface Poll {
  id: string;
  title: string;
  options: PollOption[];
  totalVotes: number;
  createdAt: string;
  uniqueVoters?: number;
  locationFilter?: any;
  // Additional properties for mobile app
  pollNumber: string;
  secureHash: string;
  status: string;
  endDate?: Date;
  imageUrl?: string;
  youtubeUrl?: string;
  isAnonymous: boolean;
  hasForum: boolean;
  forumCreatedAt?: Date;
  qualityScore?: number;
  commentCount?: number;
  likeCount?: number;
  categories?: any[];
  _count?: {
    votes: number;
    comments: number;
  };
  // Additional properties used in components
  description?: string;
  totalComments?: number;
  user?: PollUser;
  userPollNumber?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes?: number;
  _count?: { votes: number };
  color?: string;
  percentage?: number;
}

export interface VoteResponse {
  success: boolean;
  message?: string;
  requiresDemographics?: boolean;
  requiresVerification?: boolean;
  vote?: any;
}

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  pollNumber: string;
  parentId?: string | null;
  user: {
    id: string;
    username: string;
    image: string | null;
    userLevel: string;
  };
  replies?: Comment[];
  likes?: {
    id: string;
    userId: string;
  }[];
  isAuthor?: boolean;
}

export interface HistoricalData {
  date: string;
  votes: number;
  uniqueVoters: number;
}
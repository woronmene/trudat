export interface PollUser {
  name: string;
  level: string;
}

export interface PollOption {
  id: string;
  text: string;
  voteCount: number;
}

export interface Poll {
  id: string;
  title: string;
  description: string;
  userPollNumber: string;
  createdAt: string;
  user: PollUser;
  options: PollOption[];
  totalVotes: number;
  totalComments: number;
  // New fields for marker system
  markers?: {
    [filterKey: string]: {
      milestones: Array<{
        type: string;
        label: string;
        date: string;
        priority: number;
        data: {
          totalVotes: number;
          uniqueVoters: number;
          optionBreakdown?: Array<{
            id: string;
            text: string;
            color: string;
            votes: number;
            percentage: number;
          }>;
          lastCalculated: string;
        };
      }>;
      metadata?: {
        filterDetails?: string;
        lastUpdated?: string;
        calculationVersion?: string;
        pollCreatedAt?: string;
        hasLocationFilter?: boolean;
        totalMilestones?: number;
      };
    };
  };
  defaultFilter?: string;
  availableFilters?: string[];
}

export interface PollCardProps {
  poll: Poll;
  href?: string;
}

export interface KeyDate {
  id: string;
  eventType: string;
  eventTitle: string;
  date: Date;
  priority: number;
  mkAnalytics: string | {
    X: number;
    Y: number;
    Z: number;
    V: number;
    [key: string]: any;
  };
  filterInfo?: string;
  isLive: boolean;
  tooltip?: string;
} 
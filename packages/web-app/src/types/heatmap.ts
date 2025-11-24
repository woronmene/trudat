export interface Location {
  lat: number;
  lng: number;
  name: string;
}

export interface Vote {
  id: string;
  location: Location;
  timestamp: Date;
  optionId: string;
}

export interface LocationCluster {
  center: {
    lat: number;
    lng: number;
  };
  radius: number;
  weight: number;
  votes: Vote[];
}

export interface VoteDensity {
  location: Location;
  density: number;
  timeRange: {
    start: Date;
    end: Date;
  };
}

export interface TemporalAnalysis {
  timeOfDay: Record<string, number>;
  dayOfWeek: Record<string, number>;
  trends: {
    increasing: boolean;
    rate: number;
  };
}

export interface HeatMapProps {
  votes: Vote[];
  locations: Location[];
  startDate: Date;
  endDate: Date;
  onLocationSelect?: (location: Location) => void;
  pollNumber: string;
  userLevel: number;
  isLoggedIn: boolean;
  isPollCreator: boolean;
  onTimeRangeChange: (start: Date, end: Date) => void;
  poll?: {
    id: string;
    title: string;
    createdAt: string;
    totalVotes: number;
    uniqueVoters?: number;
    locationFilterType?: string;
    locationFilterLocations?: string[];
    markers?: any;
  };
} 
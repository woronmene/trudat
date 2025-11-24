import { API_BASE_URL, API_URL } from '@/config';
import type { Poll, Comment, HistoricalData, VoteResponse } from '@/types/poll';

export interface PollsResponse {
  polls: Poll[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export const fetchPolls = async (page = 1, limit = 12, search = ''): Promise<PollsResponse> => {
  const response = await fetch(
    `${API_BASE_URL}/api/polls/public?page=${page}&limit=${limit}&search=${encodeURIComponent(search)}`
  );
  
  if (!response.ok) {
    throw new Error('Failed to fetch polls');
  }

  return response.json();
};

export const fetchPoll = async (secureHash: string): Promise<Poll> => {
  const response = await fetch(`${API_BASE_URL}/api/polls/${secureHash}`);
  
  if (!response.ok) {
    throw new Error('Failed to fetch poll');
  }

  return response.json();
};

export const createPoll = async (pollData: {
  title: string;
  description?: string;
  options: string[];
  visibility: 'public' | 'private';
  imageUrl?: string;
  youtubeUrl?: string;
  isAnonymous?: boolean;
}): Promise<Poll> => {
  const response = await fetch(`${API_BASE_URL}/api/polls/create`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(pollData),
  });

  if (!response.ok) {
    throw new Error('Failed to create poll');
  }

  return response.json();
};

export async function getPoll(pollId: string): Promise<Poll> {
  try {
    const response = await fetch(`${API_URL}/api/polls/${pollId}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch poll');
    }

    const poll = await response.json();
    
    // Use the stored quality score from the database
    const qualityScore = poll.qualityScore || 0;

    return {
      ...poll,
      qualityScore
    };
  } catch (error) {
    console.error('Error fetching poll:', error);
    throw error;
  }
}

export async function getHistoricalData(pollNumber: string, date: Date): Promise<HistoricalData> {
  const response = await fetch(
    `${API_BASE_URL}/api/polls/${pollNumber}/historical-data?date=${date.toISOString()}`
  );
  if (!response.ok) throw new Error('Failed to fetch historical data');
  return response.json();
}

export async function getComments(
  pollNumber: string,
  page = 1,
  limit = 10
): Promise<{ comments: Comment[]; pagination: { total: number; pages: number; currentPage: number; limit: number } }> {
  const response = await fetch(
    `${API_BASE_URL}/api/public/polls/${pollNumber}/comments?page=${page}&limit=${limit}`
  );
  if (!response.ok) throw new Error('Failed to fetch comments');
  return response.json();
}

export async function addComment(pollNumber: string, content: string): Promise<Comment> {
  const response = await fetch(`${API_BASE_URL}/api/polls/${pollNumber}/comments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ content }),
  });
  if (!response.ok) throw new Error('Failed to add comment');
  return response.json();
}

export async function getReplies(
  pollNumber: string,
  commentId: string
): Promise<{ replies: Comment[] }> {
  const response = await fetch(
    `${API_BASE_URL}/api/polls/${pollNumber}/comments/${commentId}/replies`
  );
  if (!response.ok) throw new Error('Failed to fetch replies');
  return response.json();
}

export interface VoteResponse {
  success: boolean;
  vote?: any;
  requiresVerification?: {
    email: boolean;
    phone: boolean;
  };
  requiresDemographics?: boolean;
  message?: string;
  analytics?: {
    totalVotes: number;
    uniqueVoters: number;
    sentimentChanges: number;
    volatility: number;
    countries: Array<{
      country: string;
      region: string;
      totalVotes: number;
      uniqueVoters: number;
      percentage: string;
    }>;
  };
}

export async function vote(
  pollNumber: string,
  optionId: string,
  location: { latitude: number; longitude: number }
): Promise<VoteResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/public/polls/${pollNumber}/vote`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        optionId,
        latitude: location.latitude,
        longitude: location.longitude,
      }),
      credentials: 'include',
    });

    if (!response.ok) {
      const error = await response.json();
      
      // Check for verification requirements
      if (error.message === 'Both email and phone verification required to vote') {
        return {
          success: false,
          requiresVerification: true
        };
      }
      
      // Check for demographics requirements
      if (error.error === 'Demographics required for voting') {
        return {
          success: false,
          requiresDemographics: true,
          message: 'These fields are required to classify and validate your votes as may be required by some polls.'
        };
      }
      
      throw new Error(error.message || 'Failed to vote');
    }

    const data = await response.json();
    return {
      success: true,
      vote: data
    };
  } catch (error) {
    console.error('Error voting:', error);
    throw error;
  }
}

export async function likePoll(pollNumber: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/polls/${pollNumber}/like`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to like poll');
}

export async function dislikePoll(pollNumber: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/polls/${pollNumber}/dislike`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to dislike poll');
}

export async function subscribeToPoll(pollNumber: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/polls/${pollNumber}/subscribe`, {
    method: 'POST',
  });
  if (!response.ok) throw new Error('Failed to subscribe to poll');
} 

interface SearchResponse {
  polls: Poll[];
  total: number;
  query?: string;
}

export async function searchPolls(query: string, page: number = 1): Promise<SearchResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/polls/search?q=${encodeURIComponent(query)}&page=${page}&limit=12`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch search results');
    }

    const data = await response.json();
    
    // Process polls to include calculated fields and handle anonymous polls
    const processedPolls = data.polls.map((poll: any) => {
      // Use the stored quality score from the database
      const qualityScore = poll.qualityScore || 0;

      // Ensure we have the user data
      const userData = poll.user ? {
        username: poll.isAnonymous ? 'Anonymous' : poll.user.username,
        userLevel: poll.user.userLevel
      } : { username: 'Unknown', userLevel: 'USER' };

      return {
        ...poll,
        qualityScore,
        user: userData,
        options: poll.options.map((option: any) => ({
          id: option.id,
          text: option.text,
          color: option.color,
          voteCount: option._count?.votes || 0
        })),
        voteCount: poll._count?.votes || 0,
        commentCount: poll._count?.comments || 0
      };
    });

    return {
      polls: processedPolls,
      total: data.total,
      query: data.query
    };
  } catch (error) {
    console.error('Search error:', error);
    throw error;
  }
}

export async function getPolls(page: number = 1): Promise<SearchResponse> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/polls?page=${page}&limit=12`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch polls');
    }

    const data = await response.json();
    
    // Process polls to include calculated fields and handle anonymous polls
    const processedPolls = data.polls.map((poll: any) => {
      // Use the stored quality score from the database
      const qualityScore = poll.qualityScore || 0;

      // Ensure we have the user data
      const userData = poll.user ? {
        username: poll.isAnonymous ? 'Anonymous' : poll.user.username,
        userLevel: poll.user.userLevel
      } : { username: 'Unknown', userLevel: 'USER' };

      return {
        ...poll,
        qualityScore,
        user: userData,
        options: poll.options.map((option: any) => ({
          id: option.id,
          text: option.text,
          color: option.color,
          voteCount: option._count?.votes || 0
        })),
        voteCount: poll._count?.votes || 0,
        commentCount: poll._count?.comments || 0
      };
    });

    return {
      polls: processedPolls,
      total: data.total
    };
  } catch (error) {
    console.error('Error fetching polls:', error);
    throw error;
  }
}

export async function getTrendingPolls(): Promise<Poll[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/polls/trending`);

    if (!response.ok) {
      throw new Error('Failed to fetch trending polls');
    }

    const polls = await response.json();
    
    // Process polls to include calculated fields
    return polls.map((poll: any) => {
      const qualityScore = poll.qualityScore || 0;
      return {
        ...poll,
        qualityScore
      };
    });
  } catch (error) {
    console.error('Error fetching trending polls:', error);
    throw error;
  }
}

export async function getRecentPolls(): Promise<Poll[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/polls/recent`);

    if (!response.ok) {
      throw new Error('Failed to fetch recent polls');
    }

    const polls = await response.json();
    
    // Process polls to include calculated fields
    return polls.map((poll: any) => {
      const qualityScore = poll.qualityScore || 0;
      return {
        ...poll,
        qualityScore
      };
    });
  } catch (error) {
    console.error('Error fetching recent polls:', error);
    throw error;
  }
}

// Demographics API interfaces
export interface DemographicsData {
  optionText: string;
  optionColor: string;
  totalUniqueVoters: number;
  maleCount: number;
  femaleCount: number;
  otherCount: number;
  under18: number;
  age18to24: number;
  age25to34: number;
  age35to44: number;
  age45to54: number;
  age55to64: number;
  age65Plus: number;
}

export interface DemographicsResponse {
  success: boolean;
  data: DemographicsData[];
}

export interface BatchDemographicsRequest {
  dates: string[];
}

export interface BatchDemographicsResponse {
  [date: string]: {
    genderBreakdown: Record<string, number>;
    ageGroupBreakdown: Record<string, number>;
    geographicSpread: Record<string, number>;
    topCountries: Array<{ country: string; count: number }>;
    totalUniqueVoters: number;
  };
}

// Real-time demographics API - Updated to use enhanced public API with comprehensive coordinate mapping
export async function getPollDemographics(pollNumber: string): Promise<DemographicsResponse> {
  try {
    // Use the enhanced public demographics API with comprehensive geographic coordinate mapping
    const response = await fetch(`${API_BASE_URL}/api/public/polls/${pollNumber}/demographics`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch demographics data');
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching demographics:', error);
    throw error;
  }
}

// Batch demographics API for historical data
export async function getBatchDemographics(
  pollNumber: string,
  dates: string[]
): Promise<BatchDemographicsResponse> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/polls/${pollNumber}/demographics/batch`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ dates }),
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch batch demographics data');
    }

    return response.json();
  } catch (error) {
    console.error('Error fetching batch demographics:', error);
    throw error;
  }
}

export async function getPollAnalytics(pollNumber: string): Promise<{
  pollNumber: string;
  summary: {
    totalVotes: number;
    uniqueVoters: number;
    sentimentChanges: number;
    volatility: number;
    lastUpdated: string;
  };
  countries: Array<{
    country: string;
    region: string;
    totalVotes: number;
    uniqueVoters: number;
    percentage: string;
  }>;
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
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analytics/poll/${pollNumber}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch analytics data');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching analytics:', error);
    throw error;
  }
}

export async function getUniqueVotes(
  pollNumber: string,
  date: Date
): Promise<{
  pollId: string;
  pollNumber: number;
  title: string;
  targetDate: string;
  totalUniqueVotes: number;
  options: Array<{
    id: string;
    text: string;
    color: string;
    votes: number;
    percentage: number;
  }>;
  uniqueVotes: Array<{
    userId: string;
    username: string;
    optionId: string;
    optionText: string;
    optionColor: string;
    votedAt: string;
    latitude: number;
    longitude: number;
  }>;
}> {
  try {
    const dateParam = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
    const response = await fetch(
      `${API_BASE_URL}/api/polls/${pollNumber}/indexed-option-breakdown?date=${dateParam}&defaultFilter=glo_bal`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch unique votes');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching unique votes:', error);
    throw error;
  }
}

// VDT (Vote Distribution Table) API interfaces
export interface VDTData {
  T1: number; M1: number; F1: number; O1: number;
  T2: number; M2: number; F2: number; O2: number;
  T3: number; M3: number; F3: number; O3: number;
  T4: number; M4: number; F4: number; O4: number;
}

export interface VDTOption {
  id: string;
  text: string;
  color: string;
  index: number;
}

export interface VDTResponse {
  success: boolean;
  data: {
    pollNumber: string;
    pollTitle: string;
    keyDate: string | null;
    locationFilter: string;
    options: VDTOption[];
    vdtData: VDTData;
    validation: Array<{
      option: number;
      total: number;
      male: number;
      female: number;
      other: number;
      sum: number;
      isValid: boolean;
    }>;
    totalVotes: number;
    timestamp: string;
  };
}

export interface VDTBreakdownResponse {
  data: Array<{ label: string; count: number; percentage: number }>;
  total: number;
  queryTime: number;
}

// VDT API - Get Vote Distribution Table data
export async function getVDTData(
  pollNumber: string,
  keyDate?: Date,
  locationFilter?: string
): Promise<VDTResponse> {
  try {
    const params = new URLSearchParams({
      pollNumber,
      ...(keyDate && { keyDate: keyDate.toISOString().split('T')[0] }),
      ...(locationFilter && { locationFilter })
    });

    const response = await fetch(`${API_BASE_URL}/api/analytics/vdt?${params}`, {
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch VDT data');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching VDT data:', error);
    throw error;
  }
} 

// VDT Breakdown API - Get demographic breakdowns (location | age | ethnicity)
export async function getVDTBreakdown(
  pollNumber: string,
  type: 'location' | 'age' | 'ethnicity',
  optionNumber: number, // 1-4
  date?: Date,
  locationFilter?: string
): Promise<VDTBreakdownResponse> {
  try {
    const params = new URLSearchParams({
      pollNumber,
      type,
      optionId: String(optionNumber),
      ...(date && { date: date.toISOString().split('T')[0] }),
      ...(locationFilter && locationFilter !== 'glo_bal' && { locationFilter })
    });

    const response = await fetch(`/api/analytics/vdt/breakdown?${params.toString()}`, {
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error('Failed to fetch VDT breakdown');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching VDT breakdown:', error);
    throw error;
  }
}
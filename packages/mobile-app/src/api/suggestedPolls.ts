import { API_URL } from '../config';

export interface Poll {
  id: string;
  title: string;
  description?: string;
  categories: Array<{
    id: string;
    name: string;
  }>;
  _count: {
    votes: number;
    comments: number;
  };
  user: {
    id: string;
    username: string;
    userLevel: string;
  };
}

export interface CategoryGroup {
  category: string;
  polls: Poll[];
}

export const getSuggestedPolls = async (
  excludePollId?: string,
  categoryId?: string,
  currentPollId?: string
): Promise<CategoryGroup[]> => {
  try {
    const url = new URL(`${API_URL}/api/public/polls/suggested`);
    
    if (excludePollId) {
      url.searchParams.append('excludePollId', excludePollId);
    }
    if (categoryId) {
      url.searchParams.append('categoryId', categoryId);
    }
    if (currentPollId) {
      url.searchParams.append('currentPollId', currentPollId);
    }
    
    // Add limit parameter to fetch 20 suggested polls
    url.searchParams.append('limit', '20');

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to fetch suggested polls');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching suggested polls:', error);
    throw error;
  }
}; 
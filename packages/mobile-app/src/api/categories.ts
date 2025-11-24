import { API_URL } from '../config';

export interface Category {
  id: string;
  name: string;
  description?: string;
}

export const getCategories = async (currentPollId?: string): Promise<string[]> => {
  try {
    const url = new URL(`${API_URL}/api/categories`);
    if (currentPollId) {
      url.searchParams.append('currentPollId', currentPollId);
    }

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error('Failed to fetch categories');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
}; 
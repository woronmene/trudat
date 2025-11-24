import { API_BASE_URL } from '../config';
import { Forum, ForumPost } from '../types/forum';

// Default threshold for automatic forum creation
const DEFAULT_COMMENT_THRESHOLD = 1000; // Number of total comments (including replies) to trigger forum creation

export async function getForums(): Promise<Forum[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/forums/active`);

    if (!response.ok) {
      throw new Error('Failed to fetch forums');
    }

    const data = await response.json();
    return data.forums || [];
  } catch (error) {
    console.error('Error fetching forums:', error);
    throw error;
  }
}

export async function getForum(id: string): Promise<Forum> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/forums/${id}`);

    if (!response.ok) {
      throw new Error('Failed to fetch forum');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching forum:', error);
    throw error;
  }
}

export async function createForumPost(forumId: string, postData: {
  title: string;
  content: string;
}): Promise<ForumPost> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/forums/${forumId}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(postData),
    });

    if (!response.ok) {
      throw new Error('Failed to create forum post');
    }

    return await response.json();
  } catch (error) {
    console.error('Error creating forum post:', error);
    throw error;
  }
}

export async function getForumPosts(forumId: string, page: number = 1): Promise<{
  posts: ForumPost[];
  total: number;
}> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/forums/${forumId}/posts?page=${page}&limit=10`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch forum posts');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching forum posts:', error);
    throw error;
  }
}

export async function checkForumEligibility(pollNumber: string): Promise<{
  eligible: boolean;
  currentComments: number;
  threshold: number;
  hasForum: boolean;
}> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/public/polls/${pollNumber}/forum/eligibility`
    );

    if (!response.ok) {
      throw new Error('Failed to check forum eligibility');
    }

    return await response.json();
  } catch (error) {
    console.error('Error checking forum eligibility:', error);
    throw error;
  }
}

export async function triggerForumCreation(pollNumber: string): Promise<{
  success: boolean;
  forumId?: string;
  message: string;
}> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/public/polls/${pollNumber}/forum`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Failed to trigger forum creation');
    }

    return await response.json();
  } catch (error) {
    console.error('Error triggering forum creation:', error);
    throw error;
  }
}

export async function getPollForum(pollNumber: string): Promise<Forum | null> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/public/polls/${pollNumber}/forum`
    );

    if (response.status === 404) {
      return null; // No forum exists for this poll
    }

    if (!response.ok) {
      throw new Error('Failed to fetch poll forum');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching poll forum:', error);
    throw error;
  }
} 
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
    threeXThreeStarPlay?: boolean;
  };
  _count?: {
    replies: number;
    likes: number;
    dislikes: number;
  };
  replies?: Comment[];
  likes?: number;
  dislikes?: number;
  emoticons?: string[];
}

export interface CommentResponse {
  comments: Comment[];
  total: number;
  page: number;
  limit: number;
  pagination: {
    total: number;
    pages: number;
    currentPage: number;
    limit: number;
    hasMore: boolean;
  };
}

export interface CommentFormData {
  content: string;
  parentId?: string;
}

export interface CommentUpdateData {
  commentId: string;
  content: string;
} 
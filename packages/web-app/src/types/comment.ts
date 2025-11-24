import { EmoticonId } from '@/lib/emoticons';

export interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  pollNumber: string;
  parentId?: string;
  emoticons?: EmoticonId[];
  user: {
    id: string;
    username: string;
  };
  replies?: Comment[];
} 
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
    threeXThreeStarPlay?: boolean;
  };
  replies?: Comment[];
  likes?: {
    id: string;
    userId: string;
  }[];
  isAuthor?: boolean;
} 
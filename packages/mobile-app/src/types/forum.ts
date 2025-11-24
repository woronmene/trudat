export interface Forum {
  id: string;
  title: string;
  description?: string;
  postCount?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  authorId: string;
  forumId: string;
  author?: {
    id: string;
    username: string;
    image?: string;
  };
}
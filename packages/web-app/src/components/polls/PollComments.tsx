'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import CommentList from '@/components/comments/CommentList';
import { CommentForm } from '@/components/comments/CommentForm';
import { toast } from 'react-hot-toast';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  pollId: string;
  user: {
    id: string;
    username: string;
    image: string | null;
    userLevel: string;
  };
  replies?: Comment[];
  likes?: {
    id: string;
    userId: string;
  }[];
  isAuthor?: boolean;
}

interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PollCommentsProps {
  pollNumber: string;
  allowComments: boolean;
}

export function PollComments({ pollNumber, allowComments }: PollCommentsProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const [totalComments, setTotalComments] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const fetchComments = useCallback(async (pageNum = 1) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/comments/${pollNumber}?page=${pageNum}&limit=10`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      
      const data = await response.json();
      
      setComments(data.comments);
      setTotalComments(data.total);
      setHasMore(data.comments.length === 10);
      setPage(pageNum);
    } catch (err) {
      console.error('Error fetching comments:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch comments');
    } finally {
      setIsLoading(false);
    }
  }, [pollNumber]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAddComment = async (content: string) => {
    try {
      const response = await fetch(`/api/comments/${pollNumber}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      const newComment = await response.json();
      setComments(prev => [newComment, ...prev]);
      setTotalComments(prev => prev + 1);
    } catch (err) {
      console.error('Error adding comment:', err);
      setError(err instanceof Error ? err.message : 'Failed to add comment');
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchComments(newPage);
    }
  };

  if (isLoading) {
    return <div className="text-center py-4 text-gray-400">Loading comments...</div>;
  }

  console.log('Rendering PollComments with:', {
    commentsCount: comments.length,
    pagination,
    allowComments
  });

  return (
    <div className="space-y-4">
      {allowComments && (
        <CommentForm onSubmit={handleAddComment} />
      )}
      <CommentList
        pollNumber={pollNumber}
        comments={comments}
        onCommentUpdated={handleAddComment}
      />
      {pagination.totalPages > 1 && (
        <div className="flex justify-center space-x-2 mt-4">
          <button
            onClick={() => handlePageChange(pagination.page - 1)}
            disabled={pagination.page === 1}
            className="px-3 py-1 rounded border border-gray-700 bg-[#23272f] text-gray-200 hover:bg-[#181A20] hover:text-white transition disabled:bg-[#181A20] disabled:text-gray-500 disabled:border-gray-800"
          >
            Previous
          </button>
          <span className="px-3 py-1 text-gray-200 bg-[#181A20] border border-gray-800 rounded">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => handlePageChange(pagination.page + 1)}
            disabled={pagination.page === pagination.totalPages}
            className="px-3 py-1 rounded border border-gray-700 bg-[#23272f] text-gray-200 hover:bg-[#181A20] hover:text-white transition disabled:bg-[#181A20] disabled:text-gray-500 disabled:border-gray-800"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
} 
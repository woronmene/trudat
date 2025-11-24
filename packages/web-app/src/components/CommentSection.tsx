'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { formatDistanceToNow } from 'date-fns';
import { Comment } from '@/types/comment';
import { cn } from '@/lib/utils';
import { safeFetchPoll, hasData, hasError } from '@/lib/safe-fetch';
import CommentList from './CommentList';
import AddComment from './AddComment';

interface CommentSectionProps {
  pollNumber: string;
  initialComments?: Comment[];
  onCommentAdded?: (comment: Comment) => void;
  onCommentUpdated?: (comment: Comment) => void;
  onCommentDeleted?: (commentId: string) => void;
}

export default function CommentSection({ 
  pollNumber, 
  initialComments = [], 
  onCommentAdded, 
  onCommentUpdated, 
  onCommentDeleted 
}: CommentSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchComments = async () => {
      if (!pollNumber) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await safeFetchPoll<{ comments: Comment[] }>(pollNumber, '/comments');
        
        if (hasError(response)) {
          console.error('Error fetching comments:', response.error);
          setError(response.error);
        } else if (hasData(response)) {
          setComments(response.data.comments);
        }
      } catch (error) {
        console.error('Error fetching comments:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch comments');
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [pollNumber]);

  const handleCommentAdded = (newComment: Comment) => {
    setComments((prevComments) => [newComment, ...prevComments]);
    onCommentAdded?.(newComment);
  };

  const handleCommentUpdated = (updatedComment: Comment) => {
    setComments((prevComments) =>
      prevComments.map((comment) =>
        comment.id === updatedComment.id ? updatedComment : comment
      )
    );
    onCommentUpdated?.(updatedComment);
  };

  const handleCommentDeleted = (commentId: string) => {
    setComments((prevComments) =>
      prevComments.filter((comment) => comment.id !== commentId)
    );
    onCommentDeleted?.(commentId);
  };

  if (loading) {
    return <div className="text-center py-4">Loading comments...</div>;
  }

  if (error) {
    return <div className="text-red-500 text-center py-4">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-white">Comments</h3>
      {session ? (
        <div className="mb-6">
          <AddComment
            pollNumber={pollNumber}
            onCommentAdded={handleCommentAdded}
          />
        </div>
      ) : (
        <div className="mb-6">
        <button
            onClick={() => signIn()}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Sign in to comment
        </button>
        </div>
      )}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex space-x-3">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white font-medium">
                {comment.user.username.charAt(0).toUpperCase()}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-white">{comment.user.username}</span>
                <span className="text-xs text-gray-400">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                  </span>
                </div>
              <p className="mt-1 text-sm text-gray-300">{comment.content}</p>
              <div className="mt-2 flex items-center space-x-4">
                {session && (
                  <button
                    onClick={() => handleReply(comment.id)}
                    className="text-sm text-gray-400 hover:text-white focus:outline-none"
                  >
                    Reply
                  </button>
                )}
                {session?.user?.id === comment.userId && (
                  <>
                    <button
                      onClick={() => handleEdit(comment)}
                      className="text-sm text-gray-400 hover:text-white focus:outline-none"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-sm text-red-400 hover:text-red-300 focus:outline-none"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 
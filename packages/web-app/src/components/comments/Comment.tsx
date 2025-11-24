import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { formatDistanceToNow } from 'date-fns';
import { Comment as CommentType } from '@/types/comment';

interface CommentProps {
  comment: CommentType;
  onReply: (commentId: string) => void;
  onEdit: (comment: CommentType) => void;
  onDelete: (commentId: string) => void;
}

export const Comment: React.FC<CommentProps> = ({
  comment,
  onReply,
  onEdit,
  onDelete,
}) => {
  const { data: session } = useSession();
  const isAuthor = session?.user?.id === comment.userId;

  return (
    <div className="flex space-x-3">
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
              onClick={() => onReply(comment.id)}
              className="text-sm text-gray-400 hover:text-white focus:outline-none"
            >
              Reply
            </button>
          )}
          {isAuthor && (
            <>
              <button
                onClick={() => onEdit(comment)}
                className="text-sm text-gray-400 hover:text-white focus:outline-none"
              >
                Edit
              </button>
              <button
                onClick={() => onDelete(comment.id)}
                className="text-sm text-red-400 hover:text-red-300 focus:outline-none"
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}; 
'use client';

import React, { useState } from 'react';

interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
  replies?: Comment[];
}

interface DiscussionForumProps {
  comments: Comment[];
  onAddComment: (content: string) => void;
  onReply: (commentId: string, content: string) => void;
}

export default function DiscussionForum({ comments, onAddComment, onReply }: DiscussionForumProps) {
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      onAddComment(newComment.trim());
      setNewComment('');
    }
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (replyingTo && replyContent.trim()) {
      onReply(replyingTo, replyContent.trim());
      setReplyingTo(null);
      setReplyContent('');
    }
  };

  const renderComment = (comment: Comment) => (
    <div key={comment.id} className="mb-4 p-4 bg-white rounded-lg shadow">
      <div className="flex justify-between items-start mb-2">
        <span className="font-semibold">{comment.author}</span>
        <span className="text-sm text-gray-500">{comment.timestamp}</span>
      </div>
      <div className="flex justify-between items-start">
        <p className="text-gray-700 flex-1">{comment.content}</p>
        <button
          onClick={() => setReplyingTo(comment.id)}
          className="text-sm text-blue-500 hover:text-blue-700 ml-4 shrink-0"
        >
          Reply
        </button>
      </div>

      {replyingTo === comment.id && (
        <form onSubmit={handleSubmitReply} className="mt-2">
          <textarea
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            className="w-full p-2 border rounded-md"
            placeholder="Write your reply..."
            rows={3}
          />
          <div className="flex justify-end space-x-2 mt-2">
            <button
              type="button"
              onClick={() => {
                setReplyingTo(null);
                setReplyContent('');
              }}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Reply
            </button>
          </div>
        </form>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="ml-8 mt-4">
          {comment.replies.map((reply) => renderComment(reply))}
        </div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <form onSubmit={handleSubmitComment} className="mb-8">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="w-full p-4 border rounded-md"
          placeholder="Write your comment..."
          rows={4}
        />
        <div className="flex justify-end mt-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Post Comment
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {comments.map(renderComment)}
      </div>
    </div>
  );
} 
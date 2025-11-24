import React, { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { PencilIcon, TrashIcon, FaceSmileIcon } from '@heroicons/react/24/outline';
import { EmojiPicker } from '@/components/EmojiPicker';

interface CommentItemProps {
  comment: any;
  onReply: (commentId: string, replyContent: string) => void;
  onEdit: (commentId: string) => void;
  onDelete: (commentId: string) => void;
  isEditing: boolean;
  onSaveEdit: (commentId: string, content: string) => void;
  onCancelEdit: () => void;
}

const CommentItem = ({ comment, onReply, onEdit, onDelete, isEditing, onSaveEdit, onCancelEdit }: CommentItemProps) => {
  const [showReplies, setShowReplies] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);
  const { data: session } = useSession();
  const isCurrentUser = session?.user?.id === comment.userId;

  const handleEmojiClick = (emojiData: any) => {
    setReplyContent(prev => prev + emojiData.emoji);
    setShowEmojiPicker(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="mb-4">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
            <span className="text-gray-600 text-sm font-medium">
              {comment.user?.username?.charAt(0).toUpperCase() || '?'}
            </span>
          </div>
        </div>
        <div className="flex-1">
          <div className="bg-gray-100 rounded-lg p-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="font-medium text-gray-900">
                  {comment.user?.username}
                </span>
                <span className="text-gray-500 text-sm ml-2">
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              {isCurrentUser && !isEditing && (
                <div className="flex space-x-2">
                  <button
                    onClick={() => onEdit(comment.id)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => onDelete(comment.id)}
                    className="text-gray-500 hover:text-red-500"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
            {isEditing ? (
              <div className="mt-2">
                <textarea
                  value={comment.content}
                  onChange={(e) => onSaveEdit(comment.id, e.target.value)}
                  className="w-full p-2 border rounded"
                  rows={3}
                />
                <div className="mt-2 flex justify-end space-x-2">
                  <button
                    onClick={() => onCancelEdit()}
                    className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => onSaveEdit(comment.id, comment.content)}
                    className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-gray-700">{comment.content}</p>
            )}
          </div>
          {!isEditing && (
            <div className="mt-2 flex items-center space-x-4">
              <button
                onClick={() => {
                  setIsReplying(!isReplying);
                  setShowReplies(!showReplies);
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Reply
              </button>
              {comment.replies && comment.replies.length > 0 && (
                <button
                  onClick={() => setShowReplies(!showReplies)}
                  className="text-sm text-gray-500 hover:text-gray-700"
                >
                  {showReplies ? 'Hide Replies' : `Show ${comment.replies.length} Replies`}
                </button>
              )}
            </div>
          )}
          {isReplying && !isEditing && (
            <div className="mt-3 relative">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="w-full p-2 border rounded"
                rows={2}
              />
              <div className="absolute right-2 top-2">
                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <FaceSmileIcon className="h-5 w-5" />
                </button>
                {showEmojiPicker && (
                  <div ref={emojiPickerRef} className="absolute right-0 top-8 z-10">
                    <EmojiPicker onEmojiClick={handleEmojiClick} />
                  </div>
                )}
              </div>
              <div className="mt-2 flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setIsReplying(false);
                    setReplyContent('');
                  }}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onReply(comment.id, replyContent);
                    setReplyContent('');
                    setIsReplying(false);
                  }}
                  className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Reply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      {showReplies && comment.replies && comment.replies.length > 0 && (
        <div className="ml-8 mt-4 space-y-1">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              onReply={onReply}
              onEdit={onEdit}
              onDelete={onDelete}
              isEditing={isEditing}
              onSaveEdit={onSaveEdit}
              onCancelEdit={onCancelEdit}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentItem; 
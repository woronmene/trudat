'use client';

import { useState, useEffect, useRef } from 'react';
import { Comment } from '@/types/comment';
import { CommentForm } from './CommentForm';
import { formatDistanceToNow, differenceInMinutes } from 'date-fns';
import { Pencil, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { useSession, signIn } from 'next-auth/react';
import { AVAILABLE_EMOTICONS } from '@/lib/emoticons';
import { cn } from '@/lib/utils';

interface CommentItemProps {
  comment: Comment;
  pollNumber: string;
  onCommentAdded: (comment: Comment) => void;
  onCommentUpdated: (comment: Comment) => void;
  onCommentDeleted: (commentId: string) => void;
  depth?: number;
}

export function CommentItem({ 
  comment, 
  pollNumber, 
  onCommentAdded, 
  onCommentUpdated,
  onCommentDeleted,
  depth = 0 
}: CommentItemProps) {
  const { data: session } = useSession();
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(comment.content);
  const [isExpanded, setIsExpanded] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const userName = comment.user?.username || 'Anonymous';
  const userInitial = userName.charAt(0).toUpperCase();
  const isOwner = session?.user?.id === comment.userId;
  const canReply = depth < 2; // Allow replies up to second level (depth 0 and 1)
  const canEditDelete = depth < 3; // Allow edit/delete up to third level (depth 0, 1, and 2)

  const commentAge = differenceInMinutes(new Date(), new Date(comment.createdAt));
  const canEditOrDelete = isOwner && canEditDelete && commentAge <= 5;

  const replyCount = comment.replies?.length || 0;
  const hasReplies = replyCount > 0;

  // Calculate background color based on depth
  const getBackgroundColor = (depth: number) => {
    const baseColor = '#1A1A1A';
    const colorVariation = Math.min(depth * 25, 60);
    return `color-mix(in srgb, ${baseColor} ${100 - colorVariation}%, #2A2A2A ${colorVariation}%)`;
  };

  // Add keyboard support for edit actions
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isEditing]);

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setIsEditing(false);
      setEditedContent(comment.content);
    }
  };

  const handleEdit = async () => {
    try {
      const response = await fetch(`/api/comments/${pollNumber}/edit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          commentId: comment.id,
          content: editedContent
        }),
      });

      if (!response.ok) throw new Error('Failed to update comment');
      
      const updatedComment = await response.json();
      onCommentUpdated(updatedComment);
      setIsEditing(false);
      setEditedContent(updatedComment.content);
    } catch (error) {
      console.error('Error updating comment:', error);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/comments/${pollNumber}/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId: comment.id })
      });

      if (!response.ok) throw new Error('Failed to delete comment');
      
      onCommentDeleted(comment.id);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  // Update editedContent when comment changes
  useEffect(() => {
    setEditedContent(comment.content);
  }, [comment.content]);

  return (
    <div 
      className="rounded-lg border border-[#333333] transition-all duration-200"
      style={{ 
        backgroundColor: getBackgroundColor(depth),
        marginLeft: depth > 0 ? '1rem' : '0',
      }}
    >
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-white mb-4">Delete Comment</h3>
            <p className="text-[#CCCCCC] mb-6">Are you sure you want to delete this comment? This action cannot be undone.</p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-[#CCCCCC] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-[#333333] flex items-center justify-center text-white font-medium">
            {userInitial}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <span className="font-medium text-white">{userName}</span>
                <span className="text-[#999999] text-sm">
                  {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                </span>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                {hasReplies && (
                  <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-[#999999] hover:text-white transition-colors flex items-center space-x-1"
                    title={isExpanded ? "Collapse replies" : "Expand replies"}
                  >
                    <span className="text-sm">{replyCount}</span>
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                )}
                {canEditOrDelete && (
                  <>
                    <button
                      onClick={() => setIsEditing(!isEditing)}
                      className="text-[#999999] hover:text-white transition-colors"
                      title="Edit comment (5 minutes limit)"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      className="text-[#999999] hover:text-red-500 transition-colors"
                      title="Delete comment (5 minutes limit)"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
            
            {isEditing ? (
              <div className="mt-2">
                <textarea
                  ref={textareaRef}
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  onKeyDown={handleEditKeyDown}
                  className="w-full bg-[#333333] text-white rounded p-2 min-h-[100px] focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <div className="flex justify-end space-x-2 mt-2">
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditedContent(comment.content);
                    }}
                    className="px-3 py-1 text-gray-400 hover:text-white border border-gray-500 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleEdit}
                    className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="text-[#CCCCCC] whitespace-pre-wrap break-words">
                  {comment.content}
                </div>

                {session && canReply && !isEditing && (
                  <button
                    onClick={() => setShowReplyForm(!showReplyForm)}
                    className="mt-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Reply
                  </button>
                )}

                {showReplyForm && (
                  <div className="mt-4">
                    <CommentForm
                      pollNumber={pollNumber}
                      parentId={comment.id}
                      onCommentAdded={(newComment) => {
                        onCommentAdded(newComment);
                        setShowReplyForm(false);
                      }}
                    />
                  </div>
                )}
              </>
            )}

            {comment.emoticons && comment.emoticons.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {comment.emoticons.map((emoticonId) => {
                  const emoticon = AVAILABLE_EMOTICONS.find(e => e.id === emoticonId);
                  return emoticon ? (
                    <span
                      key={emoticonId}
                      className="text-sm text-gray-400"
                      title={emoticon.description}
                    >
                      {emoticon.name}
                    </span>
                  ) : null;
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Render replies */}
      {isExpanded && comment.replies && comment.replies.length > 0 && (
        <div className="border-t border-[#333333]">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              pollNumber={pollNumber}
              onCommentAdded={onCommentAdded}
              onCommentUpdated={onCommentUpdated}
              onCommentDeleted={onCommentDeleted}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CommentItem; 
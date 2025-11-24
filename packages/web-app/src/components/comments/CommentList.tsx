'use client';

import React, { useState, useRef, useEffect } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useSession } from 'next-auth/react';
import { User, Clock, Edit2, Trash2, Reply, ChevronDown, ChevronUp, MessageSquare, Star } from 'lucide-react';
import { CommentForm } from './CommentForm';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { Comment } from '@/types/comments';
import { FiArrowUp, FiEdit2, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';

interface CommentListProps {
  pollNumber: string;
  comments: Comment[];
  onCommentUpdated: (comment?: Comment) => void;
  onCommentDeleted?: (commentId: string) => void;
}

const CommentList = ({ pollNumber, comments, onCommentUpdated, onCommentDeleted }: CommentListProps) => {
  const { user } = useAuth();
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [displayedComments, setDisplayedComments] = useState<Comment[]>(comments);
  const [page, setPage] = useState(1);
  const [hasMoreComments, setHasMoreComments] = useState(true);
  const COMMENTS_PER_PAGE = 8;
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;
  const MAX_COMMENT_LENGTH = 340;
  const EDIT_TIME_LIMIT = 5 * 60 * 1000; // 5 minutes in milliseconds
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  const isLoggedIn = !!user;
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    setDisplayedComments(comments);
  }, [comments]);

  const fetchMoreComments = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/polls/${pollNumber}/comments?page=${page + 1}&limit=${COMMENTS_PER_PAGE}`);
      if (!response.ok) throw new Error('Failed to fetch comments');
      const data = await response.json();
      
      setDisplayedComments(prev => [...prev, ...data.comments]);
      setHasMoreComments(data.pagination.hasMore);
      setPage(prev => prev + 1);
    } catch (error) {
      console.error('Error fetching more comments:', error);
      toast.error('Failed to load more comments');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    fetchMoreComments();
  };

  const canEditComment = (createdAt: string) => {
    const commentTime = new Date(createdAt).getTime();
    const currentTime = new Date().getTime();
    return currentTime - commentTime <= EDIT_TIME_LIMIT;
  };

  const handleReplySubmit = async (commentId: string) => {
    if (!replyContent.trim()) return;

    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: replyContent
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to post reply');
      }

      const newReply = await response.json();
      onCommentUpdated(newReply);
      setReplyingTo(null);
      setReplyContent('');
      toast.success('Reply added successfully');
    } catch (error) {
      console.error('Error posting reply:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to post reply');
    }
  };

  const handleEdit = async (commentId: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editContent }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to edit comment');
      }
      
      const updatedComment = await response.json();
      
      // Update the comment in the local state
      setDisplayedComments(prevComments =>
        prevComments.map(comment => {
          if (comment.id === commentId) {
            return { ...comment, content: updatedComment.content };
          }
          return {
            ...comment,
            replies: comment.replies?.map(reply =>
              reply.id === commentId ? { ...reply, content: updatedComment.content } : reply
            ),
          };
        })
      );

      setEditContent('');
      setEditingComment(null);
      toast.success('Comment updated successfully');
    } catch (error) {
      console.error('Error editing comment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to edit comment');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete comment');
      onCommentDeleted?.(commentId);
      toast.success('Comment deleted successfully');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error('Failed to delete comment');
    } finally {
      setLoading(false);
    }
  };

  const toggleReplies = async (commentId: string) => {
    if (expandedReplies.has(commentId)) {
      setExpandedReplies(prev => {
        const next = new Set(prev);
        next.delete(commentId);
        return next;
      });
    } else {
      setExpandedReplies(prev => new Set(prev).add(commentId));
      const comment = comments.find(c => c.id === commentId);
      if (comment && (!comment.replies || comment.replies.length === 0)) {
        try {
          const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}/replies`);
          if (!response.ok) throw new Error('Failed to fetch replies');
          const data = await response.json();
          onCommentUpdated(prev => prev.map(c => 
            c.id === commentId ? { ...c, replies: data.replies } : c
          ));
        } catch (error) {
          console.error('Error fetching replies:', error);
          toast.error('Failed to load replies');
        }
      }
    }
  };

  const handleEditKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>, commentId: string) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEdit(commentId);
    }
  };

  const renderComment = (comment: Comment, nestingLevel = 0) => {
    const canEdit = currentUserId === comment.user.id && canEditComment(comment.createdAt);
    const hasReplies = comment.replies && comment.replies.length > 0;
    const isExpanded = expandedReplies.has(comment.id);
    const maxNestingLevel = 2; // Maximum nesting level for replies

    const handleUserIconClick = () => {
      router.push(`/search?q=${encodeURIComponent(comment.user.username)}`);
    };

    return (
      <div key={comment.id} className={`${nestingLevel > 0 ? 'ml-8' : ''} bg-[#2A2A2A] border border-[#333333] rounded-lg p-4 mb-4`}>
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-2">
            <User size={16} className="text-white" />
            <span className="font-bold text-white">{comment.user.username}</span>
            
            {/* 3xPlay Gold Icon */}
            {comment.user.threeXThreeStarPlay && (
              <button
                onClick={handleUserIconClick}
                className="ml-1 p-1 hover:bg-yellow-500/20 rounded-full transition-colors"
                title={`View ${comment.user.username}'s polls`}
              >
                <Star size={14} className="text-yellow-400 fill-yellow-400" />
              </button>
            )}
            
            <span className="text-gray-500">•</span>
            <span className="text-sm text-gray-400">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <div className="flex items-center space-x-4">
            {canEdit && (
              <>
                <button
                  onClick={() => {
                    setEditingComment(comment.id);
                    setEditContent(comment.content);
                  }}
                  className="text-gray-400 hover:text-gray-300 transition-colors"
                  aria-label="Edit comment"
                >
                  <FiEdit2 size={14} />
                </button>
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="text-gray-400 hover:text-gray-300 transition-colors"
                  aria-label="Delete comment"
                >
                  <FiTrash2 size={14} />
                </button>
              </>
            )}
          </div>
        </div>

        {editingComment === comment.id ? (
          <div className="mt-2">
            <Textarea
              ref={editTextareaRef}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={(e) => handleEditKeyDown(e, comment.id)}
              className="w-full bg-[#1A1A1A] border border-[#333333] text-white"
              maxLength={MAX_COMMENT_LENGTH}
            />
            <div className="flex justify-end mt-2 space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingComment(null);
                  setEditContent('');
                }}
                className="text-gray-400 hover:text-gray-300"
              >
                {t('common.cancel')}
              </Button>
              <Button
                onClick={() => handleEdit(comment.id)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Save
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-2 text-gray-200">{comment.content}</div>
        )}

        <div className="mt-2 flex items-center space-x-4">
          {isLoggedIn && nestingLevel < maxNestingLevel && (
            <button
              onClick={() => setReplyingTo(comment.id)}
              className="text-gray-400 hover:text-gray-300 transition-colors flex items-center space-x-1"
            >
              <Reply size={14} />
              <span>{t('comments.reply')}</span>
            </button>
          )}
          {hasReplies && (
            <button
              onClick={() => toggleReplies(comment.id)}
              className="text-blue-400 hover:text-blue-200 hover:bg-blue-400/10 transition-all duration-200 flex items-center space-x-1 px-3 py-1.5 rounded-md"
            >
              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              <span>{comment._count?.replies || comment.replies?.length || 0} {t('comments.replies')}</span>
            </button>
          )}
        </div>

        {replyingTo === comment.id && (
          <div className="mt-4">
            <CommentForm
              onSubmit={(content) => handleReplySubmit(comment.id)}
              onCancel={() => setReplyingTo(null)}
              placeholder={t('comments.writeReply')}
            />
          </div>
        )}

        {isExpanded && comment.replies && (
          <div className="mt-4 space-y-4">
            {comment.replies.map((reply) => renderComment(reply, nestingLevel + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading && displayedComments.length === 0) {
    return <div className="text-center py-4 text-gray-400">{t('comments.loading')}</div>;
  }

  return (
    <div className="space-y-4">
      {displayedComments.map((comment) => renderComment(comment))}
      {hasMoreComments && (
        <div className="flex justify-center">
          <Button
            onClick={handleLoadMore}
            disabled={loading}
            className="min-w-[140px] py-2 px-6 rounded-lg font-semibold shadow-sm transition-all duration-200 hover:shadow-md"
            style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.ui.border, borderWidth: '1px' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = colors.background.secondary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = colors.background.tertiary;
            }}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              'Load More'
            )}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CommentList; 
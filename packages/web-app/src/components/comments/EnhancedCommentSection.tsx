'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSession, signIn } from 'next-auth/react';
import { formatDistanceToNow } from 'date-fns';
import { User, MessageSquare, Loader2, Reply, Edit2, Trash2, Pencil, ArrowUp, ChevronDown, ChevronRight, ExternalLink, Lock } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { CommentForm } from './CommentForm';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  parentId?: string | null;
  user: {
    username: string;
  };
  parent?: {
    id: string;
    user: {
      username: string;
    };
  } | null;
  _count?: {
    replies: number;
  };
  replies?: Comment[];
}

interface CommentResponse {
  comments: Comment[];
  total: number;
  page: number;
  limit: number;
}

interface EnhancedCommentSectionProps {
  pollId: string;
  initialCommentCount?: number;
  pollStatus?: string;
  userLevel?: string;
  initialComments?: Comment[];
  hasForum?: boolean;
  forumCreatedAt?: string;
  isReadOnly?: boolean;
}

const EMOJIS = ['😀', '😍', '😢', '😡', '👍', '👎'];

function EmojiRow({ onSelect }: { onSelect: (emoji: string) => void }) {
  return (
    <div className="flex space-x-2 mb-2">
      {EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          className="text-xl hover:scale-110 transition-transform"
          onClick={() => onSelect(emoji)}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

function BackToTopButton() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 200);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 left-6 z-50 bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg transition-all"
      aria-label="Back to top"
    >
      <ArrowUp className="w-6 h-6" />
    </button>
  );
}

export function EnhancedCommentSection({
  pollId: pollNumber,
  initialCommentCount = 0,
  pollStatus = 'live',
  userLevel,
  initialComments = [],
  hasForum = false,
  forumCreatedAt,
  isReadOnly = false,
}: EnhancedCommentSectionProps) {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [isLoading, setIsLoading] = useState(!initialComments.length);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalComments, setTotalComments] = useState(initialCommentCount);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [showReplies, setShowReplies] = useState<Record<string, boolean>>({});
  const [hasInitialComments] = useState(!!initialComments.length);
  const [highlightedComment, setHighlightedComment] = useState<string | null>(null);

  const isPollLive = pollStatus === 'live';

  // Update total comments when initialCommentCount changes (from database)
  useEffect(() => {
    if (initialCommentCount > 0) {
      setTotalComments(initialCommentCount);
    }
  }, [initialCommentCount]);

  // Initialize showReplies state to collapse nested comments by default
  useEffect(() => {
    if (comments.length > 0) {
      const initialShowReplies: Record<string, boolean> = {};
      const setRepliesVisible = (commentList: Comment[]) => {
        commentList.forEach(comment => {
          if (comment.replies && comment.replies.length > 0) {
            initialShowReplies[comment.id] = false; // Collapse replies by default
            setRepliesVisible(comment.replies);
          }
        });
      };
              setRepliesVisible(comments);
        setShowReplies(initialShowReplies);
    }
  }, [comments]);

  // Function to fetch updated comment count from database
  const fetchUpdatedCommentCount = async () => {
    try {
      const response = await fetch(`/api/comments/${pollNumber}?page=1&limit=1`);
      if (response.ok) {
        const data = await response.json();
        setTotalComments(data.total);
      }
    } catch (error) {
      console.error('Error fetching updated comment count:', error);
    }
  };

  const fetchComments = useCallback(async (pageNum = 1, append = false) => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/comments/${pollNumber}?page=${pageNum}&limit=10`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      
      const data = await response.json();
      

      
      if (append) {
        setComments(prev => [...prev, ...data.comments]);
      } else {
        setComments(data.comments);
      }
      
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

  // Fetch comments when component mounts or pollNumber changes
  useEffect(() => {
    if (pollNumber) {
      fetchComments();
    }
  }, [pollNumber, fetchComments]);

  const handleCommentAdded = useCallback(async (newComment: Comment) => {
    setComments(prevComments => {
      if (newComment.parentId) {
        // If it's a reply, find the parent comment and add the reply
        return prevComments.map(comment => {
          if (comment.id === newComment.parentId) {
            // Automatically expand replies when a new reply is added
            setShowReplies(prev => ({ ...prev, [comment.id]: true }));
            return {
              ...comment,
              replies: [...(comment.replies || []), newComment],
            };
          }
          // Also check if it's a reply to a reply (Level 3)
          if (comment.replies) {
            const updatedReplies = comment.replies.map(reply => {
              if (reply.id === newComment.parentId) {
                return {
                  ...reply,
                  replies: [...(reply.replies || []), newComment],
                };
              }
              return reply;
            });
            if (updatedReplies.some(r => r.replies?.some(rr => rr.id === newComment.id))) {
              return { ...comment, replies: updatedReplies };
            }
          }
          return comment;
        });
      }
      // If it's a top-level comment, add it to the beginning
      return [newComment, ...prevComments];
    });
    setTotalComments(prev => prev + 1);
    
    // Highlight the new comment
    setHighlightedComment(newComment.id);
    setTimeout(() => {
      setHighlightedComment(null);
    }, 2000); // Remove highlight after 2 seconds
  }, []);

  const handleCommentUpdated = useCallback((updatedComment: Comment) => {
    setComments(prevComments =>
      prevComments.map(comment => {
        if (comment.id === updatedComment.id) {
          return updatedComment;
        }
        if (comment.replies) {
          const updatedReplies = comment.replies.map(reply => {
            if (reply.id === updatedComment.id) {
              return updatedComment;
            }
            // Check for nested replies (Level 3)
            if (reply.replies) {
              const updatedNestedReplies = reply.replies.map(nestedReply =>
                nestedReply.id === updatedComment.id ? updatedComment : nestedReply
              );
              if (updatedNestedReplies.some(r => r.id === updatedComment.id)) {
                return { ...reply, replies: updatedNestedReplies };
              }
            }
            return reply;
          });
          if (updatedReplies.some(r => r.id === updatedComment.id || r.replies?.some(rr => rr.id === updatedComment.id))) {
            return { ...comment, replies: updatedReplies };
          }
        }
        return comment;
      })
    );
  }, []);

  const handleCommentDeleted = useCallback((commentId: string) => {
    setComments(prevComments =>
      prevComments.filter(comment => {
        if (comment.id === commentId) {
          return false;
        }
        if (comment.replies) {
          // Remove from replies
          comment.replies = comment.replies.filter(reply => {
            if (reply.id === commentId) {
              return false;
            }
            // Remove from nested replies
            if (reply.replies) {
              reply.replies = reply.replies.filter(nestedReply => nestedReply.id !== commentId);
            }
            return true;
          });
        }
        return true;
      })
    );
    setTotalComments(prev => prev - 1);
  }, []);

  const handleReply = (comment: Comment) => {
    if (isReadOnly) {
      toast.error('Comments are now read-only. Please use the discussion forum for new comments.');
      return;
    }
    setReplyingTo(comment.id);
  };

  const handleEdit = (commentId: string) => {
    if (isReadOnly) {
      toast.error('Comments are now read-only and cannot be edited.');
      return;
    }
    
    // Search for the comment at all levels
    let comment = comments.find(c => c.id === commentId);
    
    if (!comment) {
      // Search in level 2 replies
      for (const topLevelComment of comments) {
        if (topLevelComment.replies) {
          const level2Reply = topLevelComment.replies.find(r => r.id === commentId);
          if (level2Reply) {
            comment = level2Reply;
            break;
          }
          
          // Search in level 3 replies (replies to replies)
          for (const level2Reply of topLevelComment.replies) {
            if (level2Reply.replies) {
              const level3Reply = level2Reply.replies.find(r => r.id === commentId);
              if (level3Reply) {
                comment = level3Reply;
                break;
              }
            }
          }
          if (comment) break;
        }
      }
    }
    
    if (comment) {
      setEditingComment(commentId);
      setEditContent(comment.content);
    }
  };

  const handleSaveEdit = async (commentId: string) => {
    try {
      const response = await fetch(`/api/comments/${pollNumber}/edit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId, content: editContent }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update comment');
      }
      const updatedComment = await response.json();
      handleCommentUpdated(updatedComment);
      setEditingComment(null);
      setEditContent('');
      toast.success('Comment updated successfully');
    } catch (error) {
      console.error('Error updating comment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update comment');
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      const response = await fetch(`/api/comments/${pollNumber}/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete comment');
      }
      handleCommentDeleted(commentId);
      toast.success('Comment deleted successfully');
    } catch (error) {
      console.error('Error deleting comment:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete comment');
    }
  };

  const isEditable = (createdAt: string) => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return new Date(createdAt) > fiveMinutesAgo;
  };

  const toggleReplies = (commentId: string) => {
    setShowReplies(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      fetchComments(page + 1, true);
    }
  };

  const handleForumAccess = () => {
    if (!session) {
      toast.error('You must be logged in to access the forum');
      return;
    }
    
    // Navigate to forum using the same session
    // The forum API will use the same authentication token
    window.open(`/forums/${pollNumber}`, '_blank');
  };

  if (isLoading && !hasInitialComments) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
        <span className="ml-2 text-gray-400">Loading comments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Forum Notice and Access Button */}
      {hasForum && (
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-blue-400" />
              <div>
                <h3 className="text-blue-400 font-medium">Discussion Forum Created</h3>
                <p className="text-sm text-gray-400">
                  Comments are now read-only. Continue the discussion in the dedicated forum.
                  {forumCreatedAt && (
                    <span className="block text-xs text-gray-500">
                      Forum created on {new Date(forumCreatedAt).toLocaleDateString()}
                    </span>
                  )}
                </p>
              </div>
            </div>
            <Button
              onClick={handleForumAccess}
              className="bg-blue-600 hover:bg-blue-700 text-white"
              disabled={!session}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              {session ? 'Comment in Forum' : 'Login to Access Forum'}
            </Button>
          </div>
        </div>
      )}

      {/* Comment Form - Only show if no forum exists */}
      {!hasForum && session && isPollLive && (
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
          <CommentForm
            pollId={pollNumber}
            onCommentAdded={handleCommentAdded}
            pollStatus={pollStatus}
            userLevel={userLevel}
          />
        </div>
      )}

      {/* Login Prompt */}
      {!session && !hasForum && (
        <div className="rounded-lg p-4" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
          <div className="text-center">
            <p className="mb-3" style={{ color: colors.text.secondary }}>{t('comments.signInToJoinDiscussion')}</p>
            <Button onClick={() => signIn()} className="bg-blue-600 hover:bg-blue-700">
              {t('comments.signInToComment')}
            </Button>
          </div>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4" style={{ color: colors.text.primary }}>
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold" style={{ color: colors.text.primary }}>
            {totalComments} {t('comments.title')}
          </h3>
          {hasForum && (
            <span className="text-sm flex items-center" style={{ color: colors.text.secondary }}>
              <Lock className="w-4 h-4 mr-1" />
              Read Only
            </span>
          )}
        </div>

        {comments.length === 0 ? (
          <div className="text-center py-8" style={{ color: colors.text.secondary }}>
            {hasForum ? (
              <div>
                <p>{t('forum.migratedFromPollComments')}</p>
                <Button
                  onClick={handleForumAccess}
                  className="mt-2 bg-blue-600 hover:bg-blue-700"
                  disabled={!session}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  {session ? 'View Forum' : 'Login to View Forum'}
                </Button>
              </div>
            ) : (
              <p>No comments yet. Be the first to comment!</p>
            )}
          </div>
        ) : (
          <>
            {comments.map(comment => renderComment(comment))}
            
            {hasMore && !hasForum && (
              <div className="text-center pt-4">
                <Button
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  variant="outline"
                  className="min-w-[160px] py-2 px-6 rounded-lg font-semibold shadow-sm transition-all duration-200 hover:shadow-md"
                  style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.ui.border, borderWidth: '1px' }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = colors.background.secondary;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = colors.background.tertiary;
                  }}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    <>
                      <ArrowUp className="w-4 h-4 mr-2" />
                      {t('comments.loadMore')}
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );

  function renderComment(comment: Comment, depth = 0) {
    const isEditing = editingComment === comment.id;
    const hasReplies = comment.replies && comment.replies.length > 0;
    const isRepliesVisible = showReplies[comment.id] !== undefined ? showReplies[comment.id] : hasReplies; // Default to true if comment has replies
    const isHighlighted = highlightedComment === comment.id;



    return (
      <div
        key={comment.id}
        className={`rounded-lg p-4 ${
          depth > 0 ? 'ml-8' : ''
        } transition-all duration-500 ${
          isHighlighted ? 'ring-2 ring-green-500/50 bg-green-900/10 border-green-500/30' : ''
        }`}
        style={{
          backgroundColor: colors.background.card,
          borderColor: colors.ui.borderHover,
          borderWidth: '1px'
        }}
      >
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium flex items-center gap-1" style={{ color: colors.text.primary }}>
              <User className="w-4 h-4 inline-block" style={{ color: colors.text.secondary }} />
              {comment.user.username}
              {depth > 0 && comment.parent && (
                <span className="text-xs ml-2" style={{ color: colors.brand.primary }}>
                  ↳ Reply to @{comment.parent.user.username}
                </span>
              )}
              {isHighlighted && (
                <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full ml-2 animate-pulse">
                  New
                </span>
              )}
            </span>
            <span className="text-xs" style={{ color: colors.text.tertiary }}>
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            {session?.user && comment.userId === session.user.id && isEditable(comment.createdAt) && !isReadOnly && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(comment.id)}
                  className="hover:opacity-80"
                >
                  <Pencil className="w-4 h-4" style={{ color: colors.text.secondary }} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(comment.id)}
                  className="hover:opacity-80"
                >
                  <Trash2 className="w-4 h-4" style={{ color: colors.status.error }} />
                </Button>
              </>
            )}
            {session?.user && depth < 2 && !isReadOnly && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleReply(comment)}
                title="Reply"
                className="rounded-md p-2 transition-all"
                style={{ color: colors.brand.primary }}
              >
                <Reply className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
        
        {isEditing ? (
          <div className="mb-4">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  if (e.shiftKey) {
                    // Allow Shift+Enter for new line (default behavior)
                    return;
                  } else if (e.metaKey || e.ctrlKey) {
                    // Ctrl/Cmd+Enter to save
                    e.preventDefault();
                    if (editContent.trim() && editContent !== comment.content) {
                      handleSaveEdit(comment.id);
                    }
                  }
                }
              }}
              className="w-full rounded-lg p-3 min-h-[80px] focus:outline-none transition-colors"
              style={{ backgroundColor: colors.background.input, color: colors.text.primary, borderColor: colors.ui.borderHover, borderWidth: '1px' }}
              rows={3}
            />
            <div className="flex justify-end space-x-2 mt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingComment(null);
                  setEditContent('');
                }}
                className="text-gray-400 hover:text-gray-200"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleSaveEdit(comment.id)}
                disabled={!editContent.trim() || editContent === comment.content}
              >
                Save
              </Button>
            </div>
          </div>
        ) : (
          <p className="mb-3" style={{ color: colors.text.primary }}>{comment.content}</p>
        )}
        
        {replyingTo === comment.id && !isReadOnly && (
          <div className="mb-4">
            <CommentForm
              pollId={pollNumber}
              parentId={comment.id}
              onCommentAdded={(reply) => {
                if (reply) {
                  handleCommentAdded(reply);
                  // Keep the reply form open briefly to show the new comment
                  // Then collapse after a short delay
                  setTimeout(() => {
                    setReplyingTo(null);
                  }, 1500); // 1.5 second delay
                } else {
                  setReplyingTo(null);
                }
              }}
              compact
              pollStatus={pollStatus}
              userLevel={userLevel}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setReplyingTo(null)}
              className="mt-2 text-gray-400 hover:text-gray-200"
            >
              {t('common.cancel')}
            </Button>
          </div>
        )}
        
        {/* Reply count and toggle button */}
        {hasReplies && (
          <div className="mt-3 pt-3" style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => toggleReplies(comment.id)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md transition-all duration-200"
              style={{ color: colors.brand.primary }}
            >
              {isRepliesVisible ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              <span>
                {comment.replies?.length} {t('comments.replies')}
              </span>
            </Button>
          </div>
        )}
        
        {/* Nested replies */}
        {hasReplies && isRepliesVisible && (
          <div className="mt-4 space-y-2">
            {comment.replies?.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  }
} 
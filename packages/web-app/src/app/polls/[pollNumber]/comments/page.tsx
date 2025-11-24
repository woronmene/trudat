'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { toast } from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { MessageSquare, Smile, ChevronDown } from 'lucide-react';
import { useSession } from 'next-auth/react';

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  user: {
    id: string;
    username: string;
  };
  replies?: Comment[];
  _count?: {
    replies: number;
  };
}

interface PaginationInfo {
  total: number;
  pages: number;
  currentPage: number;
  limit: number;
  hasMore: boolean;
}

const MAX_COMMENT_LENGTH = 340;

export default function CommentsPage() {
  const params = useParams();
  const pollNumber = params.pollNumber as string;
  const { data: session } = useSession();
  const isLoggedIn = !!session?.user;

  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [pagination, setPagination] = useState<PaginationInfo>({
    total: 0,
    pages: 0,
    currentPage: 1,
    limit: 10,
    hasMore: false
  });
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');

  // Ensure we never render duplicate items that would create duplicate React keys
  const uniqueById = <T extends { id: string }>(items: T[] = []): T[] => {
    const seen = new Set<string>();
    const deduped: T[] = [];
    for (const item of items) {
      if (!item || !item.id) continue;
      if (!seen.has(item.id)) {
        seen.add(item.id);
        deduped.push(item);
      }
    }
    return deduped;
  };

  useEffect(() => {
    if (pollNumber) {
      fetchComments(1);
    }
  }, [pollNumber]);

  const fetchComments = async (page = 1) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/public/polls/${pollNumber}/comments?page=${page}&limit=${pagination.limit}`);
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      const data = await response.json();
      
      const incoming = Array.isArray(data.comments) ? data.comments : [];
      if (page === 1) {
        setComments(uniqueById(incoming));
      } else {
        setComments(prev => uniqueById([...(prev || []), ...incoming]));
      }

      setPagination({
        total: data.pagination?.total || 0,
        pages: data.pagination?.pages || 0,
        currentPage: data.pagination?.currentPage || 1,
        limit: data.pagination?.limit || pagination.limit,
        hasMore: data.pagination?.hasMore || false
      });
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast.error('Failed to load comments');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) {
        throw new Error('Failed to add comment');
      }

      const newCommentData = await response.json();
      setComments(prev => uniqueById([newCommentData, ...(prev || [])]));
      setNewComment('');
      toast.success('Comment added successfully');
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Failed to add comment');
    }
  };

  const handleReplySubmit = async (commentId: string) => {
    if (!replyContent.trim()) return;

    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: replyContent,
          parentId: commentId
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to post reply');
      }

      const newReply = await response.json();
      setComments(prev => prev.map(c => {
        if (c.id === commentId) {
          const updatedReplies = uniqueById([...(c.replies || []), newReply]);
          return { ...c, replies: updatedReplies };
        }
        return c;
      }));

      setReplyingTo(null);
      setReplyContent('');
      toast.success('Reply added successfully');
    } catch (error) {
      console.error('Error posting reply:', error);
      toast.error('Failed to post reply');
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
          const incomingReplies = Array.isArray(data.replies) ? data.replies : [];
          setComments(prev => prev.map(c =>
            c.id === commentId ? { ...c, replies: uniqueById(incomingReplies) } : c
          ));
        } catch (error) {
          console.error('Error fetching replies:', error);
          toast.error('Failed to load replies');
        }
      }
    }
  };

  const handleLoadMore = () => {
    if (pagination.hasMore) {
      fetchComments(pagination.currentPage + 1);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold text-white mb-6">{t('comments.title')}</h1>

      {isLoggedIn && (
        <div className="mb-6">
          <textarea
            value={newComment}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length <= MAX_COMMENT_LENGTH) {
                setNewComment(value);
              }
            }}
            placeholder="Add a comment..."
            className="w-full p-3 bg-[#2A2A2A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
            rows={3}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-sm text-[#999999]">
              {newComment.length}/{MAX_COMMENT_LENGTH} characters
            </span>
            <button
              onClick={handleAddComment}
              disabled={!newComment.trim() || newComment.length > MAX_COMMENT_LENGTH}
              className="px-4 py-2 bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Post Comment
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-[#2A2A2A] p-4 rounded-lg">
            <div className="flex justify-between items-start">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-sm font-medium text-gray-600">
                      {comment.user?.username?.charAt(0).toUpperCase() || 'A'}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-white">
                        {comment.user?.username}
                      </p>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                  <p className="text-[#CCCCCC] mt-1">{comment.content}</p>
                </div>
              </div>
              {isLoggedIn && (
                <button
                  onClick={() => setReplyingTo(comment.id)}
                  className="text-sm text-[#4A90E2] hover:text-[#357ABD] flex items-center gap-1"
                >
                  <MessageSquare className="w-4 h-4" />
                  Reply
                </button>
              )}
            </div>

            {replyingTo === comment.id && (
              <div className="mt-4">
                <textarea
                  value={replyContent}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value.length <= MAX_COMMENT_LENGTH) {
                      setReplyContent(value);
                    }
                  }}
                  placeholder="Write your reply..."
                  className="w-full p-3 bg-[#3A3A3A] text-white border border-[#333333] rounded-lg focus:outline-none focus:border-[#4A90E2]"
                  rows={3}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-[#999999]">
                    {replyContent.length}/{MAX_COMMENT_LENGTH} characters
                  </span>
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyContent('');
                      }}
                      className="px-3 py-1 text-sm text-gray-400 hover:text-gray-300"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleReplySubmit(comment.id)}
                      disabled={!replyContent.trim() || replyContent.length > MAX_COMMENT_LENGTH}
                      className="px-3 py-1 text-sm bg-[#4A90E2] text-white rounded-lg hover:bg-[#357ABD] disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Send
                    </button>
                  </div>
                </div>
              </div>
            )}

            {comment._count && comment._count.replies > 0 && (
              <button
                onClick={() => toggleReplies(comment.id)}
                className="mt-2 flex items-center gap-1 text-blue-400 hover:text-blue-200 hover:bg-blue-400/10 transition-all duration-200 px-3 py-1.5 rounded-md"
              >
                <MessageSquare className="w-4 h-4" />
                <span>{comment._count.replies}</span>
                <ChevronDown 
                  className={`w-4 h-4 transition-transform duration-200 ${
                    expandedReplies.has(comment.id) ? 'transform rotate-180' : ''
                  }`}
                />
              </button>
            )}

            {expandedReplies.has(comment.id) && comment.replies && comment.replies.length > 0 && (
              <div className="mt-4 ml-8 space-y-4 border-l-2 border-[#333333] pl-4">
                {comment.replies.map((reply) => (
                  <div key={reply.id} className="bg-[#333333] p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-white">
                        {reply.user?.username || 'Anonymous User'}
                      </span>
                      <span className="text-sm text-[#999999]">
                        {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-[#CCCCCC] mt-1">{reply.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {pagination.hasMore && (
        <button
          onClick={handleLoadMore}
          className="mt-4 px-6 py-3 bg-[#23293a] text-gray-100 font-semibold rounded-lg hover:bg-blue-800 hover:text-white border border-blue-800 transition-all duration-200 hover:shadow-md"
        >
          {t('comments.loadMore')}
        </button>
      )}
    </div>
  );
} 
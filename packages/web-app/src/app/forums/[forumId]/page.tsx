'use client';

import React from 'react';
import { useEffect, useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { MessageCircle, ThumbsUp, ThumbsDown, Reply, Share2, Flag, ArrowLeft, ChevronUp, ChevronDown, Search, Edit, Trash2, ArrowUp, Image, Link as LinkIcon, Info, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { EmojiPicker } from '@/components/emoji-picker';
import { ForumPollCard } from '@/components/ForumPollCard';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  author: {
    id: string;
    username: string;
  };
  _count: {
    likes: number;
  };
  replies?: Reply[];
  parentReplyId?: string;
}

export default function ForumPage() {
  const params = useParams<{ forumId: string }>();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const { colors } = useTheme();
  const isLoggedIn = !!session?.user?.id;
  const [poll, setPoll] = useState<any | null>(null);
  const [forumPost, setForumPost] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [relatedDiscussions, setRelatedDiscussions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [replyContent, setReplyContent] = useState('');
  const [mainPostContent, setMainPostContent] = useState('');
  const [showPollLink, setShowPollLink] = useState(true);
  const [pollStatus, setPollStatus] = useState<string>('live');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const forumId = params?.forumId as string;
  const [showImageUpload, setShowImageUpload] = useState(false);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const MAX_COMMENT_LENGTH = 10000; // Reddit-like for comments
  const MAX_TITLE = 300;
  const MAX_BODY = 40000;
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostBody, setNewPostBody] = useState('');
  const [creatingPost, setCreatingPost] = useState(false);
  const [showPostComposer] = useState(false);
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set());
  const MAX_PREVIEW_CHARS = 1000;

  // Utility function to check if content is within 5-minute edit window
  const isWithinEditWindow = (createdAt: string) => {
    const createdTime = new Date(createdAt).getTime();
    const now = new Date().getTime();
    const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
    return (now - createdTime) <= fiveMinutes;
  };

  // Handle main post submission
  const handleSubmitMainPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mainPostContent.trim()) return;
    
    try {
      const response = await fetch(`/api/forums/${forumId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          content: mainPostContent,
          forumPostId: forumPost.id, // Use the existing forum post ID
          parentReplyId: null // This makes it a top-level reply
        }),
      });
      
      if (response.ok) {
        const newReply = await response.json();
        // Add the new reply to the existing replies
        setForumPost(prev => ({
          ...prev,
          replies: [...(prev.replies || []), newReply]
        }));
        setMainPostContent('');
        // No page refresh - just update the state
      }
    } catch (error) {
      // Handle error silently in production
    }
  };

  useEffect(() => {
    if (session?.user?.id) setUserId(session.user.id);
  }, [session]);



  useEffect(() => {
    if (!forumId) return;

      const fetchData = async () => {
      try {
          const response = await fetch(`/api/forums/${forumId}`);
        const data = await response.json();
        setPoll(data.poll);
        setPollStatus(data.poll?.status || 'live');
        setForumPost(data.forumPost);
        setUserId(data.userId);
        
          const relatedResponse = await fetch(`/api/forums/${forumId}/related`);
        const relatedData = await relatedResponse.json();
        setRelatedDiscussions(Array.isArray(relatedData) ? relatedData : []);
      } catch (error) {
        setRelatedDiscussions([]);
      }
    };

    const fetchPoll = async () => {
      try {
          const response = await fetch(`/api/polls/${forumId}`);
        const data = await response.json();
        setPoll(data);
        setPollStatus(data?.status || 'live');
        setShowPollLink(data && data.status !== 'archived');
      } catch (error) {
        // Handle error silently in production
      }
    };

    fetchData();
    fetchPoll();
  }, [forumId]);

  if (!poll || !forumPost) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="rounded-lg p-4 mb-6 border animate-pulse" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <div className="h-6 rounded w-3/4 mb-4" style={{ backgroundColor: colors.background.tertiary }}></div>
            <div className="h-4 rounded w-1/2 mb-4" style={{ backgroundColor: colors.background.tertiary }}></div>
            <div className="grid grid-cols-2 gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-8 rounded" style={{ backgroundColor: colors.background.tertiary }}></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }
  // No editing controls for the main forum intro post per platform rules


  // Helper function to get display name based on anonymity
  const getDisplayName = (username: string, isAnonymous: boolean, isPollCreator: boolean = false) => {
    if (isAnonymous && isPollCreator) {
      return t('forum.anonymous');
    }
    return username;
  };

  const handleEdit = async (replyId: string) => {
    const reply = forumPost.replies.find((r: any) => r.id === replyId);
    if (reply) {
      setEditingReplyId(replyId);
      setEditContent(reply.content);
    }
  };

  const handleDelete = async (replyId: string) => {
    if (confirm(t('forum.confirm.deleteReply'))) {
      try {
        const response = await fetch(`/api/forums/${forumId}/reply/${replyId}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          window.location.reload();
        }
      } catch (error) {
        // Handle error silently in production
      }
    }
  };

  const handleReply = (replyId: string) => {
    setReplyingTo(replyId);
    setReplyContent('');
  };

  const handleFlag = async (replyId: string) => {
    try {
      const response = await fetch(`/api/forums/${forumId}/reply/${replyId}/flag`, {
        method: 'POST',
      });
      if (response.ok) {
        alert(t('forum.alert.contentFlagged'));
      }
    } catch (error) {
      // Handle error silently in production
    }
  };

  const handleSaveEdit = async (replyId: string) => {
    try {
      const response = await fetch(`/api/forums/${forumId}/reply/${replyId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editContent }),
      });
      if (response.ok) {
        // Update state instead of reloading
        setForumPost(prev => ({
          ...prev,
          replies: prev.replies.map((r: any) => 
            r.id === replyId ? { ...r, content: editContent } : r
          )
        }));
        setEditingReplyId(null);
        setEditContent('');
      } else {
        const error = await response.json();
        alert(error.error || t('forum.alert.failedToPostReply'));
      }
    } catch (error) {
      // Handle error silently in production
    }
  };

  const handleSubmitReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    try {
      const response = await fetch(`/api/forums/${forumId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: replyContent,
          forumPostId: forumPost.id,
          parentReplyId: replyingTo
        }),
      });

      if (response.ok) {
        const newReply = await response.json();
        // Update the forum post with the new reply
        setForumPost(prev => ({
          ...prev,
          replies: [...(prev.replies || []), newReply]
        }));
        setReplyContent('');
        setReplyingTo(null);
      } else {
        const error = await response.json();
        alert(error.error || t('forum.alert.failedToPostReply'));
      }
    } catch (error) {
      console.error('Error posting reply:', error);
      alert(t('forum.alert.failedToPostReply'));
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitReply(e);
    }
  };

  const handleUploadImage = async (file: File) => {
    try {
      const key = `forums/${forumId}/${Date.now()}-${file.name}`;
      const presign = await fetch(`/api/uploads/presign?key=${encodeURIComponent(key)}&contentType=${encodeURIComponent(file.type)}`);
      if (!presign.ok) throw new Error(t('forum.alert.failedToGetPresignedUrl'));
      const { url, publicUrl } = await presign.json();

      const put = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!put.ok) throw new Error(t('forum.alert.failedToUploadToS3'));

      setReplyContent(prev => `${prev}\n![image](${publicUrl})`);
      setShowImageUpload(false);
    } catch (e) {
      alert(t('forum.alert.imageUploadFailed'));
    }
  };

  const addLinkToContent = () => {
    if (linkUrl) {
      setReplyContent(prev => prev + ` [${linkUrl}](${linkUrl})`);
      setLinkUrl('');
      setShowLinkInput(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || newPostTitle.length > MAX_TITLE || newPostBody.length > MAX_BODY) return;
    try {
      setCreatingPost(true);
      const res = await fetch(`/api/forums/${forumId}/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newPostTitle.trim(), content: newPostBody })
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || t('forum.alert.failedToCreatePost'));
        return;
      }
      setNewPostTitle('');
      setNewPostBody('');
      setShowPostComposer(false);
      // Reload data to include new thread
      const response = await fetch(`/api/forums/${forumId}`);
      const data = await response.json();
      setForumPost(data.forumPost);
    } catch (err) {
      alert(t('forum.alert.failedToCreatePost'));
    } finally {
      setCreatingPost(false);
    }
  };

  // Filter discussions based on search query
  const filteredDiscussions = (relatedDiscussions || []).filter(discussion => 
    discussion?.poll?.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Build nested reply tree
  const buildReplyTree = (flatReplies: any[] = []) => {
    const byParent = new Map<string | null, any[]>();
    for (const r of flatReplies) {
      const key = r.parentId || null;
      const arr = byParent.get(key) || [];
      arr.push(r);
      byParent.set(key, arr);
    }
    const roots = (byParent.get(null) || []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const getChildren = (id: string) => (byParent.get(id) || []).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return { roots, getChildren };
  };

  const { roots: rootReplies, getChildren } = buildReplyTree(forumPost?.replies);

  const getReplyContainerStyle = (depth: number) => {
    const baseStyle = {
      borderColor: colors.ui.borderHover,
      borderWidth: '1px'
    };

    if (depth === 0) {
      return {
        ...baseStyle,
        backgroundColor: colors.background.card,
        borderRadius: '0.5rem',
        padding: '1rem'
      };
    } else if (depth === 1) {
      return {
        ...baseStyle,
        backgroundColor: colors.background.tertiary,
        borderRadius: '0.375rem',
        padding: '0.75rem 0.75rem 0.75rem 1rem',
        marginTop: '0.75rem',
        marginLeft: '1.5rem',
        borderLeftWidth: '2px',
        borderLeftColor: colors.brand.primary
      };
    } else {
      return {
        ...baseStyle,
        backgroundColor: colors.background.input,
        borderRadius: '0.375rem',
        padding: '0.5rem 0.5rem 0.5rem 1rem',
        marginTop: '0.5rem',
        marginLeft: '2.5rem',
        borderLeftWidth: '2px',
        borderLeftColor: colors.brand.secondary
      };
    }
  };

  const handleVote = async (replyId: string, type: 'up' | 'down') => {
    try {
      const res = await fetch(`/api/forums/${forumId}/replies/${replyId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voteType: type })
      });
      if (res.ok) {
        const data = await res.json();
        // update count locally
        setForumPost((prev: any) => {
          if (!prev) return prev;
          const updated = { ...prev, replies: [...(prev.replies || [])] };
          const idx = updated.replies.findIndex((r: any) => r.id === replyId);
          if (idx >= 0) {
            const r = { ...updated.replies[idx] };
            r._count = { ...(r._count || {}), likes: data.voteCount };
            updated.replies[idx] = r;
          }
          return updated;
        });
      }
    } catch (e) {
      // Handle error silently in production
    }
  };

  const renderReply = (reply: any, depth: number = 0) => (
    <div key={reply.id} style={getReplyContainerStyle(depth)}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: colors.brand.primary }}>
            <span className="text-xs font-medium" style={{ color: colors.text.inverse }}>
              {reply.author?.username?.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <span className="font-medium block truncate text-sm" style={{ color: colors.text.primary }}>{reply.author?.username}</span>
            <span className="text-xs block" style={{ color: colors.text.tertiary }}>
              {formatDistanceToNow(new Date(reply.createdAt), { addSuffix: true })}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2 flex-shrink-0">
          {userId === reply.author?.id && (
            <>
              {isWithinEditWindow(reply.createdAt) && (
                <button
                  onClick={() => handleEdit(reply.id)}
                  className="p-1 transition-colors"
                  style={{ color: colors.text.tertiary }}
                  title={t('forum.actions.edit')}
                >
                  <Edit className="w-4 h-4" />
                </button>
              )}
              {isWithinEditWindow(reply.createdAt) && (
                <button
                  onClick={() => handleDelete(reply.id)}
                  className="p-1 transition-colors"
                  style={{ color: colors.text.tertiary }}
                  title={t('forum.actions.delete')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </>
          )}
          <button
            onClick={() => handleFlag(reply.id)}
            className="p-1 transition-colors"
            style={{ color: colors.text.tertiary }}
            title={t('forum.actions.flag')}
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="whitespace-pre-wrap mb-3 text-sm sm:text-[0.95rem]" style={{ color: colors.text.primary }}>
        {editingReplyId === reply.id ? (
          <div className="space-y-3">
            <div className="relative">
              <Textarea
                name="content"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[100px] pr-12"
                style={{ backgroundColor: colors.background.input, borderColor: colors.ui.border, color: colors.text.primary, borderWidth: '1px' }}
              />
              <div className="absolute right-2 top-2">
                <EmojiPicker onEmojiSelect={(emoji) => setEditContent(prev => prev + emoji)} />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <Button
                variant="outline"
                onClick={() => setEditingReplyId(null)}
                className="w-full sm:w-auto"
                style={{ color: colors.text.secondary, borderColor: colors.ui.border }}
              >
                {t('forum.actions.cancel')}
              </Button>
                              <Button
                  onClick={() => handleSaveEdit(reply.id)}
                  className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                >
                  {t('forum.actions.saveChanges')}
                </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-2">
              {(reply.content.startsWith('[Migrated from comments]') || reply.content.startsWith('[Migrated reply]')) && (
                <span title={t('forum.migratedFromComments')}>
                  <Info className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                </span>
              )}
              {(() => {
                const cleaned = reply.content.replace(/^\[Migrated from comments]\s*/, '').replace(/^\[Migrated reply]\s*/, '');
                const isExpanded = expandedReplies.has(reply.id);
                const isLong = cleaned.length > MAX_PREVIEW_CHARS;
                const shown = isExpanded || !isLong ? cleaned : cleaned.slice(0, MAX_PREVIEW_CHARS) + '…';
                return (
                  <span className="break-words">
                    {shown}
                    {isLong && (
                      <button
                        className="inline-flex items-center ml-2 text-xs"
                        style={{ color: colors.brand.primary }}
                        onClick={() => {
                          setExpandedReplies(prev => {
                            const next = new Set(prev);
                            if (next.has(reply.id)) next.delete(reply.id); else next.add(reply.id);
                            return next;
                          });
                        }}
                      >
                        {isExpanded ? t('common.showLess') : t('common.showMore')} {isExpanded ? <ChevronUp className="w-3 h-3 ml-1" /> : <ChevronDown className="w-3 h-3 ml-1" />}
                      </button>
                    )}
                  </span>
                );
              })()}
            </div>
          </>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors" onClick={() => handleVote(reply.id, 'up')}>
            <ThumbsUp className="w-4 h-4" />
            <span className="text-sm">{reply._count?.likes || 0}</span>
          </button>
          <button className="flex items-center space-x-1 text-gray-400 hover:text-red-400 transition-colors" onClick={() => handleVote(reply.id, 'down')}>
            <ThumbsDown className="w-4 h-4" />
          </button>
          {depth < 2 && (
            <button
              onClick={() => handleReply(reply.id)}
              className="flex items-center space-x-1 text-gray-400 hover:text-blue-400 transition-colors"
            >
              <Reply className="w-4 h-4" />
              <span className="text-sm">{t('forum.actions.reply')}</span>
            </button>
          )}
        </div>
        <button className="text-gray-400 hover:text-blue-400 transition-colors" title={t('forum.actions.share')}>
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {replyingTo === reply.id && (
        <div className="mt-3 p-3 bg-[#2a2b2e] rounded-lg border border-[#3a3b3e]">
          <form onSubmit={handleSubmitReply}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2 text-gray-400">
                <button type="button" className="p-1 hover:text-white" title={t('forum.actions.addImage')} onClick={() => setShowImageUpload(true)}>
                  <Image className="w-4 h-4" />
                </button>
                <div className="p-1 hover:text-white" title={t('forum.actions.emoji')}>
                  <EmojiPicker onEmojiSelect={(emoji) => setReplyContent(prev => prev + emoji)} />
                </div>
              </div>
            </div>
            <Textarea
              name="content"
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder={t('forum.placeholder.thoughts')}
              className="bg-[#1f1f1f] border border-[#3a3b3e] text-white placeholder-gray-400 mb-2 min-h-[80px]"
              required
            />
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setReplyingTo(null)}
                className="text-gray-400 hover:text-white border-[#3a3b3e] w-full sm:w-auto"
              >
                {t('forum.actions.cancel')}
              </Button>
              <Button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 w-full sm:w-auto"
                disabled={!replyContent.trim()}
              >
                {t('forum.actions.reply')}
              </Button>
            </div>
          </form>
        </div>
      )}

      {getChildren(reply.id).length > 0 && depth < 2 && (
        <div className="mt-2">
          {getChildren(reply.id).map((child) => renderReply(child, depth + 1))}
        </div>
      )}
    </div>
  );

  // Split filtered discussions into sections
  const trendingDiscussions = filteredDiscussions.slice(0, 5);
  const recentDiscussions = filteredDiscussions.slice(5, 10);
  const mostActiveDiscussions = filteredDiscussions
    .sort((a, b) => (b?._count?.replies || 0) - (a?._count?.replies || 0))
    .slice(0, 5);

  return (<div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
          {/* Header */}
          <div className="border-b sticky top-0 z-40" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between h-16">
                <div className="flex items-center space-x-4">
                  <Link href="/forums" className="transition-colors" style={{ color: colors.text.secondary }} onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary} onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}>
                    <ArrowLeft className="w-6 h-6" />
                  </Link>
                  <h1 className="text-lg sm:text-xl font-bold" style={{ color: colors.text.primary }}>{t('forum.discussion.title')}</h1>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: colors.text.tertiary }} />
                    <input
                      type="text"
                      placeholder={t('forum.search.placeholder')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="rounded-lg pl-10 pr-4 py-2 w-32 sm:w-48 md:w-64 focus:outline-none focus:ring-2"
                      style={{ 
                        backgroundColor: colors.background.input, 
                        color: colors.text.primary,
                        borderColor: colors.ui.border,
                        borderWidth: '1px'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

      <div className="container mx-auto px-4 py-6">
            <div className="max-w-6xl mx-auto">
              {/* Poll Summary Card */}
          {poll && forumPost && (
                <div className="mb-6">
            <ForumPollCard 
              poll={{
                ...poll,
                status: pollStatus,
                secureHash: poll.secureHash
              }}
                    author={forumPost.user}
              forumId={forumId}
            />


                </div>
          )}

          {/* Main Content and Sidebar Layout */}
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Main Content */}
            <div className="flex-1 min-w-0">
                  {/* Enhanced Reply Form */}
                  {isLoggedIn && (
                    <div className="rounded-lg p-4 sm:p-6 mb-6 shadow-lg" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
                      <h3 className="text-base sm:text-lg font-semibold mb-4" style={{ color: colors.text.primary }}>{t('forum.addPost')}</h3>
                      <form onSubmit={handleSubmitMainPost}>
                        <div className="relative mb-4">
                    <Textarea
                      name="content"
                      value={mainPostContent}
                      onChange={(e) => setMainPostContent(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder={t('forum.placeholder.thoughts')}
                      className="min-h-[100px] sm:min-h-[120px] text-sm sm:text-base pr-20 w-full focus:ring-2"
                      style={{ 
                        backgroundColor: colors.background.input, 
                        borderColor: colors.ui.border, 
                        color: colors.text.primary,
                        borderWidth: '1px'
                      }}
                      required
                    />
                          <div className="absolute right-3 bottom-3 flex space-x-2">
                            <button
                              type="button"
                              onClick={() => setShowImageUpload(true)}
                              className="p-2 transition-colors"
                              style={{ color: colors.text.tertiary }}
                              onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary}
                              onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
                              title={t('forum.actions.addImage')}
                            >
                              <Image className="w-4 h-5 sm:w-5 sm:h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setShowLinkInput(true)}
                              className="p-2 transition-colors"
                              style={{ color: colors.text.tertiary }}
                              onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary}
                              onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
                              title={t('forum.actions.addLink')}
                            >
                              <LinkIcon className="w-4 h-5 sm:w-5 sm:h-5" />
                            </button>
                            <EmojiPicker onEmojiSelect={(emoji) => setMainPostContent(prev => prev + emoji)} />
                          </div>
                        </div>

                        {/* Image Upload Section */}
                        {showImageUpload && (
                          <div className="mb-4 p-4 bg-[#2a2b2e] rounded-lg border border-[#3a3b3e]">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => {
                                const f = e.target.files?.[0];
                                if (f) handleUploadImage(f);
                              }}
                              className="block text-sm text-gray-300"
                            />
                                            <Button 
                          type="button" 
                          variant="outline" 
                              size="sm"
                              onClick={() => setShowImageUpload(false)}
                              className="mt-2 text-gray-400 hover:text-white"
                    >
                      {t('forum.actions.cancel')}
                    </Button>
                  </div>
                        )}

                        {/* Link Input Section */}
                        {showLinkInput && (
                          <div className="mb-4 p-4 bg-[#2a2b2e] rounded-lg border border-[#3a3b3e]">
                            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                              <input
                                type="url"
                                placeholder={t('forum.placeholder.url')}
                                value={linkUrl}
                                onChange={(e) => setLinkUrl(e.target.value)}
                                className="flex-1 bg-[#3a3b3e] border border-[#4a4b4e] text-white placeholder-gray-400 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                              />
                              <Button
                                type="button"
                                onClick={addLinkToContent}
                                size="sm"
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                {t('forum.actions.add')}
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setShowLinkInput(false)}
                                className="text-gray-400 hover:text-white"
                              >
                                {t('forum.actions.cancel')}
                              </Button>
                            </div>
                            </div>
                          )}

                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
                          <div className="text-sm text-gray-400">
                            {mainPostContent.length}/{MAX_COMMENT_LENGTH} {t('forum.actions.characters')}
                          </div>
                          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3 w-full sm:w-auto">
                                <Button 
                                  type="button" 
                                  variant="outline" 
                              className="w-full sm:w-auto font-medium"
                              style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.ui.border, borderWidth: '1px' }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.backgroundColor = colors.background.secondary;
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.backgroundColor = colors.background.tertiary;
                              }}
                                  onClick={() => {
                                setMainPostContent('');
                                    setReplyingTo(null);
                                setShowImageUpload(false);
                                setShowLinkInput(false);
                                  }}
                                >
                              {t('forum.actions.cancel')}
                                </Button>
                                <Button 
                                  type="submit" 
                              className="bg-blue-600 hover:bg-blue-700 text-white px-6 w-full sm:w-auto"
                              disabled={!mainPostContent.trim() || mainPostContent.length > MAX_COMMENT_LENGTH}
                                >
                              {t('forum.actions.createPost')}
                                </Button>
                              </div>
                        </div>
                      </form>
                      </div>
                  )}

                  {/* Discussions Section */}
                  <div className="rounded-lg border shadow-lg" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>

                    <div className="p-4 sm:p-6">
                      {rootReplies && rootReplies.length > 0 ? (
                        <div className="space-y-4 sm:space-y-6">
                          {rootReplies.map((reply: any) => renderReply(reply))}
                        </div>
                      ) : (
                        <div className="text-center py-12">
                          <MessageCircle className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
                          <h3 className="text-lg sm:text-xl font-medium mb-2" style={{ color: colors.text.secondary }}>{t('forum.empty.noReplies')}</h3>
                          <p style={{ color: colors.text.tertiary }}>{t('forum.empty.startDiscussion')}</p>
              </div>
                      )}
            </div>
                  </div>
                </div>

                {/* Sidebar - Hidden on mobile, shown on lg+ */}
                <div className="hidden lg:block lg:w-80 space-y-6">
                  {/* Related Discussions */}
                  <div className="rounded-lg border shadow-lg" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>
                    <div className="p-4 border-b" style={{ borderColor: colors.ui.borderHover }}>
                      <h4 className="text-lg font-semibold" style={{ color: colors.text.primary }}>{t('forum.sidebar.relatedDiscussions')}</h4>
                    </div>
                    <div className="p-4 space-y-4">
                  {/* Trending */}
                  <div>
                        <h5 className="text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>{t('forum.sidebar.trending')}</h5>
                        <div className="space-y-2">
                      {trendingDiscussions.map((discussion) => (
                        <Link
                          key={discussion.id}
                          href={`/forums/${discussion.poll.secureHash}`}
                              className="block p-2 rounded transition-colors group"
                              style={{ backgroundColor: 'transparent' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div className="flex items-center justify-between">
                                <span className="text-sm truncate transition-colors" style={{ color: colors.text.primary }} title={discussion.poll.title}>
                                  {discussion.poll.title}
                                </span>
                                <ChevronUp className="w-4 h-4 text-green-400" />
                          </div>
                        </Link>
                      ))}
                      {trendingDiscussions.length === 0 && (
                            <p className="text-sm px-2" style={{ color: colors.text.tertiary }}>{t('forum.sidebar.noTrendingTopics')}</p>
                      )}
                    </div>
                  </div>

                  {/* Recent */}
                  <div>
                        <h5 className="text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>{t('forum.sidebar.recent')}</h5>
                        <div className="space-y-2">
                      {recentDiscussions.map((discussion) => (
                        <Link
                          key={discussion.id}
                          href={`/forums/${discussion.poll.secureHash}`}
                              className="block p-2 rounded transition-colors group"
                              style={{ backgroundColor: 'transparent' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div className="flex items-center justify-between">
                                <span className="text-sm truncate transition-colors" style={{ color: colors.text.primary }} title={discussion.poll.title}>
                                  {discussion.poll.title}
                                </span>
                                <Clock className="w-4 h-4 text-blue-400" />
                          </div>
                        </Link>
                      ))}
                      {recentDiscussions.length === 0 && (
                            <p className="text-sm px-2" style={{ color: colors.text.tertiary }}>{t('forum.sidebar.noRecentTopics')}</p>
                      )}
                    </div>
                  </div>

                  {/* Most Active */}
                  <div>
                        <h5 className="text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>{t('forum.sidebar.mostActive')}</h5>
                        <div className="space-y-2">
                      {mostActiveDiscussions.map((discussion) => (
                        <Link
                          key={discussion.id}
                          href={`/forums/${discussion.poll.secureHash}`}
                              className="block p-2 rounded transition-colors group"
                              style={{ backgroundColor: 'transparent' }}
                              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                        >
                          <div className="flex items-center justify-between">
                                <span className="text-sm truncate transition-colors" style={{ color: colors.text.primary }} title={discussion.poll.title}>
                                  {discussion.poll.title}
                                </span>
                                <MessageCircle className="w-4 h-4 text-purple-400" />
                          </div>
                        </Link>
                      ))}
                      {mostActiveDiscussions.length === 0 && (
                            <p className="text-sm px-2" style={{ color: colors.text.tertiary }}>{t('forum.sidebar.noActiveTopics')}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Forum Stats */}
                  <div className="rounded-lg border shadow-lg" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>
                    <div className="p-4 border-b" style={{ borderColor: colors.ui.borderHover }}>
                      <h4 className="text-lg font-semibold" style={{ color: colors.text.primary }}>{t('forum.sidebar.forumStats')}</h4>
                    </div>
                    <div className="p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span style={{ color: colors.text.secondary }}>{t('forum.stats.totalReplies')}</span>
                        <span className="font-medium" style={{ color: colors.text.primary }}>{forumPost.replies?.length || 0}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: colors.text.secondary }}>{t('forum.stats.created')}</span>
                        <span className="font-medium" style={{ color: colors.text.primary }}>
                          {formatDistanceToNow(new Date(forumPost.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span style={{ color: colors.text.secondary }}>{t('forum.stats.lastActivity')}</span>
                        <span className="font-medium" style={{ color: colors.text.primary }}>
                          {forumPost.replies && forumPost.replies.length > 0 
                            ? formatDistanceToNow(new Date(forumPost.replies[forumPost.replies.length - 1].createdAt), { addSuffix: true })
                            : t('forum.sidebar.never')
                          }
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Sidebar Toggle - Show on mobile, hidden on lg+ */}
              <div className="lg:hidden mt-6">
                <details className="rounded-lg border shadow-lg" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>
                  <summary className="p-4 cursor-pointer font-medium border-b" style={{ color: colors.text.primary, borderColor: colors.ui.borderHover }}>
                    {t('forum.sidebar.relatedDiscussionsStats')}
                  </summary>
                  <div className="p-4 space-y-4">
                    {/* Trending */}
                    <div>
                      <h5 className="text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>{t('forum.sidebar.trending')}</h5>
                      <div className="space-y-2">
                        {trendingDiscussions.slice(0, 3).map((discussion) => (
                          <Link
                            key={discussion.id}
                            href={`/forums/${discussion.poll.secureHash}`}
                            className="block p-2 rounded transition-colors group"
                            style={{ backgroundColor: 'transparent' }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <span className="text-sm transition-colors" style={{ color: colors.text.primary }}>
                              {discussion.poll.title}
                            </span>
                          </Link>
                        ))}
            </div>
                    </div>

                    {/* Forum Stats */}
                    <div className="pt-4 border-t border-[#2a2b2e]">
                      <h5 className="text-sm font-medium text-gray-400 mb-2">{t('forum.sidebar.stats')}</h5>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-400">{t('forum.sidebar.replies')}</span>
                          <span className="text-white">{forumPost.replies?.length || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">{t('forum.stats.created')}</span>
                          <span className="text-white">
                            {formatDistanceToNow(new Date(forumPost.createdAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </details>
          </div>

          {/* Back to Top Button */}
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="fixed bottom-6 right-6 p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors z-50"
            aria-label={t('forum.actions.backToTop')}
          >
            <ArrowUp className="w-5 h-5" />
          </button>
            </div>
        </div>
  </div>);
} 
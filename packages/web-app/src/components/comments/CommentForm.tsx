'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'react-hot-toast';
import { Smile, ChevronDown, ChevronUp } from 'lucide-react';
import { useSentinelFeatures, isFeatureDisabled } from '@/hooks/useSentinelFeatures';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';

interface CommentFormProps {
  pollId: string;
  parentId?: string;
  onCommentAdded: (comment: any) => void;
  compact?: boolean;
  pollStatus?: string;
  userLevel?: string;
}

const EMOJIS = [
  // Smileys (2)
  '😀', '😊',
  // Sad faces (2)
  '😢', '😭',
  // Emotions (2)
  '🤔', '😳',
  // Actions (2)
  '👍', '👎',
  // Gestures (2)
  '❤️', '🔥',
  // Hearts & Love (2)
  '💯', '💥'
];

function EmojiPicker({ onSelect, isExpanded, onToggle, ref, colors }: { 
  onSelect: (emoji: string) => void; 
  isExpanded: boolean;
  onToggle: () => void;
  ref?: React.RefObject<HTMLDivElement>;
  colors: any;
}) {
  return (
    <div ref={ref} className="relative inline-block">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={onToggle}
        className="p-2 rounded-lg transition-all"
        style={{ color: colors.text.secondary, backgroundColor: 'transparent' }}
        aria-label="Open emoji picker"
        aria-expanded={isExpanded}
        aria-haspopup="true"
      >
        <Smile className="w-5 h-5" style={{ color: colors.text.secondary }} />
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 ml-1" style={{ color: colors.text.secondary }} />
        ) : (
          <ChevronDown className="w-4 h-4 ml-1" style={{ color: colors.text.secondary }} />
        )}
      </Button>
      
      {isExpanded && (
        <div className="absolute bottom-full left-0 mb-2 p-3 rounded-lg shadow-lg z-50 w-48" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
          <div className="grid grid-cols-4 gap-2">
            {EMOJIS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                className="text-lg hover:scale-110 transition-transform p-1 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-8 h-8 flex items-center justify-center"
                style={{ color: colors.text.primary, backgroundColor: colors.background.input }}
                onClick={() => {
                  onSelect(emoji);
                  onToggle(); // Close picker after selection
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function CommentForm({
  pollId: pollNumber,
  parentId,
  onCommentAdded,
  compact = false,
  pollStatus = 'live',
  userLevel,
}: CommentFormProps) {
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { disabledFeatures, isLoading } = useSentinelFeatures();
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const MAX_LENGTH = 340;
  const isOverLimit = content.length > MAX_LENGTH;
  const isPollLive = pollStatus === 'live';
  const [isEmojiPickerExpanded, setIsEmojiPickerExpanded] = useState(false);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  // Check if comments feature is disabled via sentinel
  const isCommentsDisabled = isFeatureDisabled('comments', disabledFeatures);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    try {
      setIsSubmitting(true);
      let url = '';
      let body: any = { content: trimmedContent };
      
      if (!parentId) {
        // Level 1: Top-level comment
        url = `/api/comments/${pollNumber}/add`;
      } else {
        // Fetch the parent comment to determine its level
        let parentComment = null;
        try {
          const parentResponse = await fetch(`/api/comments/${pollNumber}/${parentId}`);
          if (parentResponse.ok) {
            parentComment = await parentResponse.json();
          }
        } catch (err) {
          // ignore, will handle below
        }
        if (!parentComment) {
          toast.error('Parent comment not found. Please refresh and try again.');
          setIsSubmitting(false);
          return;
        }
        if (!parentComment.parentId) {
          // Parent is Level 1
          url = `/api/comments/${pollNumber}/reply`;
          body.parentCommentId = parentId;
        } else {
          // Parent is Level 2
          url = `/api/comments/${pollNumber}/reply-to-reply`;
          body.parentReplyId = parentId;
        }
      }
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || (parentId ? 'Failed to create reply' : 'Failed to create comment'));
      }

      const newComment = await response.json();
      onCommentAdded(newComment);
      setContent('');
      toast.success(parentId ? 'Reply added successfully' : 'Comment added successfully');
    } catch (error) {
      console.error('Error posting comment:', error);
      toast.error(error instanceof Error ? error.message : (parentId ? 'Failed to create reply' : 'Failed to create comment'));
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        setIsEmojiPickerExpanded(false);
      }
    };

    const handleEscapeKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsEmojiPickerExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscapeKey);
    
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscapeKey);
    };
  }, []);

  // Show disabled message if comments feature is disabled
  if (isCommentsDisabled) {
    return (
      <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded">
        <div className="flex items-center justify-center">
          <svg className="h-5 w-5 text-yellow-400 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-yellow-700">Comments are temporarily disabled.</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <EmojiPicker
        onSelect={(emoji) => setContent((prev) => prev + emoji)}
        isExpanded={isEmojiPickerExpanded}
        onToggle={() => setIsEmojiPickerExpanded((prev) => !prev)}
        ref={emojiPickerRef}
        colors={colors}
      />
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            if (e.shiftKey) {
              // Allow Shift+Enter for new line (default behavior)
              return;
            } else if (e.metaKey || e.ctrlKey) {
              // Ctrl/Cmd+Enter to submit
              e.preventDefault();
              handleSubmit(e as any);
            }
          }
        }}
        maxLength={MAX_LENGTH}
        placeholder={parentId ? t('comments.writeReply') : t('comments.addComment')}
        className={`w-full rounded-lg p-3 min-h-[80px] focus:outline-none transition-colors ${isOverLimit ? 'border-red-500' : ''}`}
        style={{ backgroundColor: colors.background.input, color: colors.text.primary, borderColor: colors.ui.border, borderWidth: '1px' }}
        rows={compact ? 2 : 4}
        disabled={isSubmitting}
      />
      <div className="flex items-center justify-between text-xs" style={{ color: colors.text.secondary }}>
        <span>{content.length}/{MAX_LENGTH}</span>
        {!isPollLive && <span style={{ color: colors.status.error }}>Comments are closed</span>}
      </div>
      <div className="flex justify-end space-x-2">
        {parentId && (
          <Button
            type="button"
            variant="outline"
            onClick={() => onCommentAdded(null)}
            size="sm"
            className="border border-gray-500 text-gray-400 hover:text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCommentAdded(null);
              }
            }}
          >
            {t('common.cancel')}
          </Button>
        )}
        <Button
          type="submit"
          disabled={!content.trim() || isSubmitting}
          className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-blue-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {isSubmitting ? t('comments.posting') : parentId ? t('comments.reply') : t('comments.postComment')}
        </Button>
      </div>
    </form>
  );
} 
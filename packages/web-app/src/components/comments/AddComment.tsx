'use client';

import { useState } from 'react';
import { Smile } from 'lucide-react';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { Comment } from '@/types/comment';

interface AddCommentProps {
  pollNumber: string;
  onCommentAdded: (comment: Comment) => void;
}

export function AddComment({ pollNumber, onCommentAdded }: AddCommentProps) {
  const [content, setContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const CHARACTER_LIMIT = 340;
  const remainingChars = CHARACTER_LIMIT - content.length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/polls/${pollNumber}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (!response.ok) throw new Error('Failed to add comment');
      
      const newComment = await response.json();
      onCommentAdded(newComment);
      setContent('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmojiSelect = (emoji: any) => {
    if (content.length + emoji.native.length <= CHARACTER_LIMIT) {
      setContent(prev => prev + emoji.native);
    }
    setShowEmojiPicker(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="relative">
        <textarea
          value={content}
          onChange={(e) => {
            if (e.target.value.length <= CHARACTER_LIMIT) {
              setContent(e.target.value);
            }
          }}
          placeholder="Add a comment..."
          className="w-full bg-[#1A1A1A] text-white rounded-lg p-4 min-h-[100px] border border-[#333333] focus:border-[#4A9EFF] focus:outline-none transition-colors"
          disabled={isSubmitting}
        />
        <div className="absolute bottom-2 right-2 flex items-center space-x-2">
          <span className={`text-sm ${remainingChars < 50 ? 'text-red-500' : 'text-[#999999]'}`}>
            {remainingChars}
          </span>
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="text-[#999999] hover:text-white transition-colors"
            disabled={isSubmitting}
          >
            <Smile size={20} />
          </button>
        </div>
        {showEmojiPicker && (
          <div className="absolute z-10 bottom-12 right-0">
            <Picker
              data={data}
              onEmojiSelect={handleEmojiSelect}
              theme="dark"
            />
          </div>
        )}
      </div>
      <div className="mt-2 flex justify-end">
        <button
          type="submit"
          disabled={!content.trim() || isSubmitting}
          className="px-4 py-2 bg-[#4A9EFF] text-white rounded-lg hover:bg-[#6BB5FF] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Posting...' : 'Post Comment'}
        </button>
      </div>
    </form>
  );
} 
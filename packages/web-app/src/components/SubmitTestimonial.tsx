'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/contexts/TranslationContext';

export default function SubmitTestimonial() {
  const { data: session } = useSession();
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);

    try {
      const response = await fetch('/api/testimonials', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: session?.user?.name || 'Anonymous',
          text,
        }),
      });

      if (response.ok) {
        setText('');
        setMessage({
          type: 'success',
          text: 'Thank you for your testimonial! It will be reviewed by our team before being published.',
        });
      } else {
        throw new Error('Failed to submit testimonial');
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'There was an error submitting your testimonial. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!session) {
    return null;
  }

  return (
    <div className="bg-[#2A2A2A] border border-[#333333] rounded-xl shadow-lg p-6">
      <h2 className="text-xl font-semibold text-white mb-4">
        Share Your Experience
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="testimonial" className="block text-sm font-medium text-gray-300 mb-2">
            Tell us about your experience with TruDat
          </label>
          <textarea
            id="testimonial"
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-3 border border-[#333333] rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-[#1A1C23] text-white placeholder-gray-400"
            rows={4}
            placeholder="Share your thoughts about TruDat and how it has helped you..."
            required
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-2 px-4 rounded-lg font-medium transition-colors ${
            isSubmitting 
              ? 'bg-[#333333] text-gray-400 cursor-not-allowed' 
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isSubmitting ? 'Submitting...' : 'Submit Testimonial'}
        </button>
      </form>
      {message && (
        <div
          className={`mt-4 p-4 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-800 text-white' 
              : 'bg-red-600 text-white'
          }`}
        >
          {message.text}
        </div>
      )}
    </div>
  );
} 
'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { FiX } from 'react-icons/fi';

interface TestimonialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TestimonialModal({ isOpen, onClose }: TestimonialModalProps) {
  const { data: session } = useSession();
  const [text, setText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const { t, language } = useTranslation();
  const { colors } = useTheme();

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
          text,
          username: session?.user?.name || 'Anonymous'
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ type: 'success', text: t('testimonials.success') });
        setText('');
        setTimeout(() => {
          onClose();
          setMessage(null);
        }, 2000);
      } else {
        setMessage({ type: 'error', text: data.message || t('testimonials.error.submit') });
      }
    } catch (error) {
      setMessage({ type: 'error', text: t('testimonials.error.tryAgain') });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  // Map language to HTML lang attribute
  const getLangAttribute = (language: string) => {
    const langMap: { [key: string]: string } = {
      'English': 'en',
      'Spanish': 'es',
      'French': 'fr',
      'German': 'de',
      'Chinese': 'zh',
      'Italian': 'it',
      'Portuguese': 'pt',
      'Russian': 'ru',
      'Japanese': 'ja',
      'Korean': 'ko',
      'Arabic': 'ar',
      'Hindi': 'hi',
      'Pidgin': 'en',
      'Swahili': 'sw'
    };
    return langMap[language] || 'en';
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: colors.background.primary + '80' }}>
      <div className="rounded-xl shadow-xl max-w-md w-full max-h-[95vh] overflow-hidden flex flex-col" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px' }}>
        <div className="flex items-center justify-between p-6" style={{ borderBottomColor: colors.ui.borderHover, borderBottomWidth: '1px' }}>
          <h2 className="text-xl font-semibold" style={{ color: colors.text.primary }}>{t('testimonials.submitYourTestimonial')}</h2>
          <button
            onClick={onClose}
            className="transition-colors"
            style={{ color: colors.text.tertiary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 p-6 overflow-y-auto" lang={getLangAttribute(language)}>
          <div className="mb-4">
            <label htmlFor="testimonial-text" className="block text-sm font-medium mb-2" style={{ color: colors.text.secondary }}>
              {t('testimonials.shareExperience')}
            </label>
            <textarea
              id="testimonial-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              required
              rows={6}
              className="w-full rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:border-transparent resize-none placeholder-[var(--text-tertiary)]"
              style={{
                backgroundColor: colors.background.input,
                borderColor: colors.ui.border,
                borderWidth: '1px',
                color: colors.text.primary
              }}
              onFocus={(e) => {
                e.target.style.borderColor = colors.brand.primary;
                e.target.style.boxShadow = `0 0 0 2px ${colors.brand.primary}40`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = colors.ui.border;
                e.target.style.boxShadow = 'none';
              }}
              placeholder={t('testimonials.placeholder')}
            />
          </div>

          {message && (
            <div
              className="mb-4 p-4 rounded-lg"
              style={{
                backgroundColor: message.type === 'success' ? colors.status.success : colors.status.error,
                color: colors.background.primary
              }}
            >
              {message.text}
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isSubmitting || !text.trim()}
              className="flex-1 font-semibold py-3 px-4 rounded-lg transition-colors"
              style={{
                backgroundColor: isSubmitting || !text.trim() ? colors.background.tertiary : colors.brand.primary,
                color: colors.background.primary
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting && text.trim()) {
                  e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting && text.trim()) {
                  e.currentTarget.style.backgroundColor = colors.brand.primary;
                }
              }}
            >
              {isSubmitting ? t('testimonials.submitting') : t('testimonials.submit')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-lg transition-colors"
              style={{
                color: colors.text.secondary,
                borderColor: colors.ui.borderHover,
                borderWidth: '1px',
                backgroundColor: 'transparent'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = colors.text.primary;
                e.currentTarget.style.backgroundColor = colors.background.tertiary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = colors.text.secondary;
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              {t('testimonials.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 
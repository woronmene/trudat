'use client';

import React, { useState } from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { MessageCircle, Send, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';

export default function Contact() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const res = await fetch('/api/admin/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          subject: formData.subject,
          message: formData.message
        })
      });
      if (!res.ok) {
        throw new Error('Request failed');
      }
      setSubmitStatus('success');
      setFormData({ name: '', email: '', subject: '', message: '' });
      toast.success(t('contact.form.success'));
    } catch (error) {
      setSubmitStatus('error');
      toast.error(t('contact.form.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-container py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <MessageCircle className="w-8 h-8" style={{ color: colors.brand.primary }} />
            <h1 className="text-3xl font-bold" style={{ color: colors.text.primary }}>
              {t('contact.title')}
            </h1>
          </div>
          <p className="max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
            {t('contact.subtitle')}
          </p>
        </div>

        {/* Back to Dashboard */}
        <div className="mb-6 text-left">
          <a
            href="/dashboard"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => (e.currentTarget as HTMLAnchorElement).style.color = colors.text.primary}
            onMouseLeave={(e) => (e.currentTarget as HTMLAnchorElement).style.color = colors.text.secondary}
          >
            ← {t('navigation.backToDashboard')}
          </a>
        </div>

        {/* Single, centered contact form */}
        <div className="max-w-2xl mx-auto">
          <div className="backdrop-blur-lg rounded-2xl p-8 shadow-xl" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
            <h2 className="text-2xl font-semibold mb-6" style={{ color: colors.text.primary }}>
              {t('contact.sendMessage')}
            </h2>

            {submitStatus === 'success' && (
              <div className="mb-6 p-4 rounded-lg flex items-center space-x-3" style={{ backgroundColor: colors.status.success + '20', borderColor: colors.status.success + '40', borderWidth: '1px' }}>
                <CheckCircle className="w-5 h-5" style={{ color: colors.status.success }} />
                <p className="text-sm" style={{ color: colors.status.success }}>
                  {t('contact.form.success')}
                </p>
              </div>
            )}

            {submitStatus === 'error' && (
              <div className="mb-6 p-4 rounded-lg flex items-center space-x-3" style={{ backgroundColor: colors.status.error + '20', borderColor: colors.status.error + '40', borderWidth: '1px' }}>
                <AlertCircle className="w-5 h-5" style={{ color: colors.status.error }} />
                <p className="text-sm" style={{ color: colors.status.error }}>
                  {t('contact.form.error')}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('contact.form.name')}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.background.input, 
                    borderColor: colors.ui.border, 
                    color: colors.text.primary, 
                    borderWidth: '1px'
                  }}
                  placeholder={t('contact.form.namePlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('contact.form.subject')}
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.background.input, 
                    borderColor: colors.ui.border, 
                    color: colors.text.primary, 
                    borderWidth: '1px'
                  }}
                  placeholder={t('contact.form.subjectPlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('contact.form.email')}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.background.input, 
                    borderColor: colors.ui.border, 
                    color: colors.text.primary, 
                    borderWidth: '1px'
                  }}
                  placeholder={t('contact.form.emailPlaceholder')}
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('contact.form.message')}
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  className="w-full px-4 py-2 rounded-lg focus:outline-none focus:ring-2"
                  style={{ 
                    backgroundColor: colors.background.input, 
                    borderColor: colors.ui.border, 
                    color: colors.text.primary, 
                    borderWidth: '1px'
                  }}
                  placeholder={t('contact.form.messagePlaceholder')}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-lg font-semibold text-lg disabled:opacity-50 flex items-center justify-center space-x-2"
                style={{ backgroundColor: colors.brand.primary, color: colors.background.primary }}
                onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC')}
                onMouseLeave={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = colors.brand.primary)}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2" style={{ borderColor: colors.background.primary }}></div>
                    <span>{t('contact.form.sending')}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    <span>{t('contact.form.send')}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
} 
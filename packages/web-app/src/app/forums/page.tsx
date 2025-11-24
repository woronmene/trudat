'use client';

import Link from 'next/link';
import { FiMessageSquare, FiUsers, FiTrendingUp, FiClock, FiArrowRight } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect, useState } from 'react';

interface Forum {
  id: string;
  title: string;
  createdAt: string;
  pollNumber: string;
  _count: {
    replies: number;
  };
}


export default function DiscussionPage() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [activeForums, setActiveForums] = useState<Forum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch active forum discussions
        const forumsResponse = await fetch('/api/forums/active');
        const forumsData = await forumsResponse.json();
        setActiveForums(forumsData.forums || []);

      } catch (error) {
        // Handle error silently in production
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary, color: colors.text.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 mx-auto" style={{ borderBottomColor: colors.brand.primary }}></div>
          <p className="mt-4" style={{ color: colors.text.secondary }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.secondary, color: colors.text.primary }}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <FiMessageSquare className="w-20 h-20 mr-4" style={{ color: colors.brand.primary }} />
          </div>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
            {t('forums.hero.subtitle')}
          </p>
        </div>

        {/* Active Discussions Section */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold" style={{ color: colors.text.primary }}>{t('forums.activeDiscussions.title')}</h2>
            <Link 
              href="/forums"
              className="inline-flex items-center text-sm"
              style={{ color: colors.brand.primary }}
              onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.secondary}
              onMouseLeave={(e) => e.currentTarget.style.color = colors.brand.primary}
            >
              {t('forums.activeDiscussions.viewAll')} <FiArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          {activeForums.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeForums.map((forum) => (
                <Link
                  key={forum.id}
                  href={`/forums/${forum.pollNumber || forum.id}`}
                  className="rounded-lg p-4 transition-colors"
                  style={{ 
                    backgroundColor: colors.background.card,
                    borderColor: colors.ui.border,
                    borderWidth: '1px',
                    height: '76px'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.background.tertiary}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.background.card}
                >
                  <div className="h-full flex flex-col">
                    <div className="flex-1">
                      <h3 className="font-semibold line-clamp-2 leading-5" style={{ color: colors.text.primary }}>
                        {forum.title.replace('Discussion: ', '')}
                      </h3>
                    </div>
                    <div className="flex justify-end -mt-1">
                      <div className="flex items-center text-sm" style={{ color: colors.text.secondary }}>
                        <FiMessageSquare className="w-4 h-4 mr-1" />
                        <span>{forum._count.replies}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-lg p-8 text-center" style={{ backgroundColor: colors.background.card }}>
              <FiMessageSquare className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
              <p style={{ color: colors.text.secondary }}>{t('forums.activeDiscussions.noDiscussions')}</p>
            </div>
          )}
        </div>


        {/* How It Works */}
        <div className="rounded-lg p-8 mb-8" style={{ backgroundColor: colors.background.card }}>
          <h2 className="text-2xl font-bold mb-6 text-center" style={{ color: colors.text.primary }}>{t('forums.howItWorks.title')}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: colors.background.primary }}>
                <FiUsers className="w-8 h-8" style={{ color: colors.brand.primary }} />
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>{t('forums.howItWorks.step1.title')}</h3>
              <p className="text-sm" style={{ color: colors.text.secondary }}>
                {t('forums.howItWorks.step1.description')}
              </p>
            </div>
            
            <div className="text-center">
              <div className="rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: colors.background.primary }}>
                <FiTrendingUp className="w-8 h-8" style={{ color: colors.status.success }} />
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>{t('forums.howItWorks.step2.title')}</h3>
              <p className="text-sm" style={{ color: colors.text.secondary }}>
                {t('forums.howItWorks.step2.description')}
              </p>
            </div>
            
            <div className="text-center">
              <div className="rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: colors.background.primary }}>
                <FiClock className="w-8 h-8" style={{ color: colors.brand.accent }} />
              </div>
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>{t('forums.howItWorks.step3.title')}</h3>
              <p className="text-sm" style={{ color: colors.text.secondary }}>
                {t('forums.howItWorks.step3.description')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 
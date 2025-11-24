'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { FiHome, FiLogIn } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import TestimonialCard from '@/components/TestimonialCard';
import TestimonialCardSkeleton from '@/components/TestimonialCardSkeleton';
import TestimonialModal from '@/components/TestimonialModal';
import RotatingBanner from '@/components/ads/RotatingBanner';

interface Testimonial {
  id: string;
  username: string;
  text: string;
  originalText?: string;
  language?: string;
  createdAt: string;
  updatedAt: string;
  status: string;
  userId?: string;
  aiAnalysis?: {
    sentiment: string;
    topics: string[];
    suggestions: string[];
  };
}

interface Pagination {
  page: number;
  total: number;
  totalPages: number;
}

interface ApiResponse {
  testimonials: Testimonial[];
  pagination: {
    currentPage: number;
    totalItems: number;
    totalPages: number;
  };
}

export default function TestimonialsPage() {
  const { data: session } = useSession();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ page: 1, total: 0, totalPages: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { language, t } = useTranslation();
  const { colors } = useTheme();

  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const response = await fetch(`/api/testimonials?page=${pagination.page}&language=${language}`);
        if (!response.ok) throw new Error('Failed to fetch testimonials');
        
        const data = await response.json() as ApiResponse;
        setTestimonials(data.testimonials);
        setPagination({
          page: data.pagination.currentPage,
          total: data.pagination.totalItems,
          totalPages: data.pagination.totalPages,
        });
      } catch (err) {
        setError(t('testimonials.error'));
      } finally {
        setIsLoading(false);
      }
    };

    fetchTestimonials();
  }, [pagination.page, language, t]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  return (
    <div className="page-container">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('testimonials.title')}</h2>
            <p style={{ color: colors.text.secondary }}>
              {t('testimonials.subtitle')}
            </p>
          </section>
        </div>

        {error && (
          <div className="text-center mb-6 sm:mb-8 p-3 sm:p-4 rounded-lg text-sm sm:text-base" style={{ backgroundColor: colors.status.error, color: colors.background.primary }}>
            {error}
          </div>
        )}

        <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading ? (
            [...Array(9)].map((_, i) => (
              <TestimonialCardSkeleton key={i} />
            ))
          ) : testimonials.length > 0 ? (
            testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))
          ) : (
            <div className="col-span-full text-center text-sm sm:text-base" style={{ color: colors.text.secondary }}>
              {t('testimonials.noTestimonials')}
            </div>
          )}
        </div>

        {pagination.totalPages > 1 && (
          <div className="flex justify-center mt-6 sm:mt-8">
            <div className="flex space-x-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-sm sm:text-base transition-colors"
                style={{
                  backgroundColor: pagination.page === 1 ? colors.background.tertiary : colors.brand.primary,
                  color: colors.background.primary
                }}
                onMouseEnter={(e) => {
                  if (pagination.page !== 1) {
                    e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC';
                  }
                }}
                onMouseLeave={(e) => {
                  if (pagination.page !== 1) {
                    e.currentTarget.style.backgroundColor = colors.brand.primary;
                  }
                }}
              >
                {t('testimonials.previous')}
              </button>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg text-sm sm:text-base transition-colors"
                style={{
                  backgroundColor: pagination.page === pagination.totalPages ? colors.background.tertiary : colors.brand.primary,
                  color: colors.background.primary
                }}
                onMouseEnter={(e) => {
                  if (pagination.page !== pagination.totalPages) {
                    e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC';
                  }
                }}
                onMouseLeave={(e) => {
                  if (pagination.page !== pagination.totalPages) {
                    e.currentTarget.style.backgroundColor = colors.brand.primary;
                  }
                }}
              >
                {t('testimonials.next')}
              </button>
            </div>
          </div>
        )}

        {/* Submit testimonial link - bottom right */}
        {session && (
          <div className="flex justify-end mt-8">
            <button
              onClick={() => setIsModalOpen(true)}
              className="underline transition-colors text-sm"
              style={{ color: colors.brand.primary }}
              onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary + 'CC'}
              onMouseLeave={(e) => e.currentTarget.style.color = colors.brand.primary}
            >
              {t('testimonials.submitTestimonial')}
            </button>
          </div>
        )}
      </main>

      {/* Ad Section */}
      <div className="mt-4 sm:mt-6 mb-6 sm:mb-8">
        <RotatingBanner />
      </div>

      <TestimonialModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
} 
"use client";

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';

export default function VoteHistoryPage() {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (session?.user) {
      fetchVoteHistory();
    } else {
      setIsLoading(false);
    }
  }, [session]);

  const fetchVoteHistory = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/user/vote-history');
      if (!res.ok) {
        // Treat non-OK as empty state
        setItems([]);
        return;
      }
      const data = await res.json();
      setItems(data.items || []);
    } catch {
      // Treat errors as empty state as requested
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!session?.user) {
    return (
      <div className="page-container container mx-auto px-4 py-8">
        <div 
          className="rounded-lg p-4 border"
          style={{ 
            backgroundColor: colors.background.secondary,
            borderColor: colors.ui.border
          }}
        >
          <p style={{ color: colors.text.primary }}>
            {t('voteHistory.signedOut')}
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="page-container container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
          {t('voteHistory.title')}
        </h1>
        <div style={{ color: colors.text.secondary }}>
          {t('voteHistory.loading')}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
        {t('voteHistory.title')}
      </h1>
      {items.length === 0 ? (
        <div style={{ color: colors.text.secondary }}>
          {t('voteHistory.empty')}
        </div>
      ) : (
        <div 
          className="rounded-lg border divide-y"
          style={{ 
            borderColor: colors.ui.border,
            backgroundColor: colors.background.secondary
          }}
        >
          {items.map((it: any) => (
            <div key={it.id} className="flex items-center justify-between p-4">
              <div>
                <div className="font-medium" style={{ color: colors.text.primary }}>
                  <Link 
                    href={`/polls/${it.pollNumber}`}
                    style={{ color: colors.text.primary }}
                    className="hover:underline"
                  >
                    {it.pollTitle || it.pollNumber}
                  </Link>
                </div>
                <div className="text-sm" style={{ color: colors.text.secondary }}>
                  {new Date(it.createdAt).toLocaleString()} • {it.optionText}
                </div>
              </div>
              <Link 
                className="text-sm hover:underline"
                style={{ color: colors.brand.accent }}
                href={`/polls/${it.pollNumber}`}
              >
                {t('voteHistory.open')}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
} 
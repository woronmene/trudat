'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Store, Users, Shield, TrendingUp } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';

export function MarketplaceDisabledPage() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => { setMounted(true); }, []);

  return (
    <div className="page-container p-8">
      <div className="max-w-4xl mx-auto">
        {/* Back to Dashboard Link */}
        <div className="mb-4">
          <Link 
            href="/dashboard"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            ← {t('navigation.backToDashboard')}
          </Link>
        </div>
        
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full" style={{ backgroundColor: colors.brand.primary }}>
              {mounted && <Store className="w-12 h-12" style={{ color: colors.text.inverse }} />}
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4" style={{ color: colors.text.primary }}>MarketPlace</h1>
          <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
            {t('marketplace.subtitle')}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-2">
                {mounted && <Users className="w-8 h-8" style={{ color: colors.text.secondary }} />}
              </div>
              <CardTitle className="text-lg" style={{ color: colors.text.primary }}>{t('marketplace.cards.anonymousTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.cards.anonymousDesc')}</p>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-2">
                {mounted && <TrendingUp className="w-8 h-8" style={{ color: colors.text.secondary }} />}
              </div>
              <CardTitle className="text-lg" style={{ color: colors.text.primary }}>{t('marketplace.cards.biddingTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.cards.biddingDesc')}</p>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-2">
                {mounted && <Shield className="w-8 h-8" style={{ color: colors.text.secondary }} />}
              </div>
              <CardTitle className="text-lg" style={{ color: colors.text.primary }}>{t('marketplace.cards.secureTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.cards.secureDesc')}</p>
            </CardContent>
          </Card>
        </div>

        <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl" style={{ color: colors.text.primary }}>{t('marketplace.comingSoon.title')}</CardTitle>
            <CardDescription style={{ color: colors.text.secondary }}>
              {t('marketplace.comingSoon.desc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="flex justify-center mb-4">
              <Badge variant="secondary" className="text-sm">{t('marketplace.comingSoon.badge')}</Badge>
            </div>
            <p className="mb-4" style={{ color: colors.text.primary }}>{t('marketplace.dev.intro')}</p>
            <ul className="text-left max-w-md mx-auto space-y-2" style={{ color: colors.text.secondary }}>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                {t('marketplace.dev.listForSale')}
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                {t('marketplace.dev.bidOnPolls')}
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                {t('marketplace.dev.transferOwnership')}
              </li>
              <li className="flex items-center">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                {t('marketplace.dev.manageTransactions')}
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

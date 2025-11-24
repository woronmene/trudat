'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
export default function AboutUsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
          <div className="prose prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.title')}</h2>
            <p style={{ color: colors.text.secondary }}>
              {t('aboutUs.introduction.content')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6" style={{ color: colors.text.primary }}>{t('aboutUs.whatIsTruDat.title')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
                <h3 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.truDatMeaning.title')}</h3>
                <p style={{ color: colors.text.secondary }}>
                  {t('aboutUs.truDatMeaning.content')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
                <h3 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.trueData.title')}</h3>
                <p style={{ color: colors.text.secondary }}>
                  {t('aboutUs.trueData.content')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6" style={{ color: colors.text.primary }}>{t('aboutUs.mission.title')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                {t('aboutUs.mission.content')}
              </p>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6" style={{ color: colors.text.primary }}>{t('aboutUs.howItWorks.title')}</h2>
            <div className="space-y-6">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
                <h3 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.verifiedVoting.title')}</h3>
                <p style={{ color: colors.text.secondary }}>
                  {t('aboutUs.verifiedVoting.intro')}
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2" style={{ color: colors.text.secondary }}>
                  <li>{t('aboutUs.verifiedVoting.b1')}</li>
                  <li>{t('aboutUs.verifiedVoting.b2')}</li>
                  <li>{t('aboutUs.verifiedVoting.b3')}</li>
                </ul>
              </div>

              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
                <h3 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.locationInsights.title')}</h3>
                <p style={{ color: colors.text.secondary }}>
                  {t('aboutUs.locationInsights.intro')}
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2" style={{ color: colors.text.secondary }}>
                  <li>{t('aboutUs.locationInsights.b1')}</li>
                  <li>{t('aboutUs.locationInsights.b2')}</li>
                  <li>{t('aboutUs.locationInsights.b3')}</li>
                </ul>
              </div>

              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
                <h3 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.analytics.title')}</h3>
                <p style={{ color: colors.text.secondary }}>
                  {t('aboutUs.analytics.intro')}
                </p>
                <ul className="list-disc list-inside mt-4 space-y-2" style={{ color: colors.text.secondary }}>
                  <li>{t('aboutUs.analytics.b1')}</li>
                  <li>{t('aboutUs.analytics.b2')}</li>
                  <li>{t('aboutUs.analytics.b3')}</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6" style={{ color: colors.text.primary }}>{t('aboutUs.security.title')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <p className="mb-4" style={{ color: colors.text.secondary }}>
                {t('aboutUs.security.intro')}
              </p>
              <ul className="list-disc list-inside space-y-2" style={{ color: colors.text.secondary }}>
                <li>{t('aboutUs.security.b1')}</li>
                <li>{t('aboutUs.security.b2')}</li>
                <li>{t('aboutUs.security.b4')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy"
                  className="transition-colors"
                  style={{ color: colors.brand.primary }}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary + 'CC'}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.brand.primary}
                >
                  {t('legal.privacyPolicy.title')}
                </Link>
                <span style={{ color: colors.text.tertiary }}>|</span>
                <Link
                  href="/legal/data-protection"
                  className="transition-colors"
                  style={{ color: colors.brand.primary }}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary + 'CC'}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.brand.primary}
                >
                  {t('legal.dataProtection.title')}
                </Link>
                <span style={{ color: colors.text.tertiary }}>|</span>
                <Link
                  href="/legal/terms-of-service"
                  className="transition-colors"
                  style={{ color: colors.brand.primary }}
                  onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary + 'CC'}
                  onMouseLeave={(e) => e.currentTarget.style.color = colors.brand.primary}
                >
                  {t('legal.termsOfService.title')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.cta.title')}</h2>
            <p className="mb-6" style={{ color: colors.text.secondary }}>
              {t('aboutUs.cta.description')}
            </p>
            <Link
              href="/testimonials"
              className="inline-block px-6 py-3 rounded-md transition-colors"
              style={{ backgroundColor: colors.brand.primary, color: colors.background.primary }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary + 'CC'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary}
            >
              {t('aboutUs.cta.viewTestimonials')}
            </Link>
          </section>

          {/* Tier Benefits Section */}
          <section className="my-12">
            <h2 className="text-2xl font-bold mb-4" style={{ color: colors.text.primary }}>{t('aboutUs.tiers.title')}</h2>
            <p className="mb-4" style={{ color: colors.text.secondary }}>
              {t('aboutUs.tiers.description')} <Link href="/benefits" className="underline" style={{ color: colors.brand.primary }} onMouseEnter={(e) => e.currentTarget.style.color = colors.brand.primary + 'CC'} onMouseLeave={(e) => e.currentTarget.style.color = colors.brand.primary}>{t('aboutUs.tiers.viewBenefits')}</Link>.
            </p>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left rounded-lg" style={{ borderColor: colors.ui.border, borderWidth: '1px', color: colors.text.secondary }}>
                <thead style={{ backgroundColor: colors.background.tertiary }}>
                  <tr>
                    <th className="px-4 py-2" style={{ color: colors.text.primary }}>{t('aboutUs.tiers.headers.tier')}</th>
                    <th className="px-4 py-2" style={{ color: colors.text.primary }}>{t('aboutUs.tiers.headers.activePolls')}</th>
                    <th className="px-4 py-2" style={{ color: colors.text.primary }}>{t('aboutUs.tiers.headers.historicalData')}</th>
                    <th className="px-4 py-2" style={{ color: colors.text.primary }}>{t('aboutUs.tiers.headers.analytics')}</th>
                    <th className="px-4 py-2" style={{ color: colors.text.primary }}>{t('aboutUs.tiers.headers.price')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
                    <td className="px-4 py-2">{t('aboutUs.tiers.rows.bronze')}</td>
                    <td className="px-4 py-2">1</td>
                    <td className="px-4 py-2">24h</td>
                    <td className="px-4 py-2">{t('aboutUs.tiers.analytics.basic')}</td>
                    <td className="px-4 py-2">{t('aboutUs.tiers.price.free')}</td>
                  </tr>
                  <tr style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
                    <td className="px-4 py-2">{t('aboutUs.tiers.rows.silver')}</td>
                    <td className="px-4 py-2">3</td>
                    <td className="px-4 py-2">30 {t('aboutUs.tiers.time.days')}</td>
                    <td className="px-4 py-2">{t('aboutUs.tiers.analytics.basicLocation')}</td>
                    <td className="px-4 py-2">$9.99/{t('aboutUs.tiers.time.month')}</td>
                  </tr>
                  <tr style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
                    <td className="px-4 py-2">{t('aboutUs.tiers.rows.gold')}</td>
                    <td className="px-4 py-2">3</td>
                    <td className="px-4 py-2">30 {t('aboutUs.tiers.time.days')}</td>
                    <td className="px-4 py-2">{t('aboutUs.tiers.analytics.advanced')}</td>
                    <td className="px-4 py-2">$19.99/{t('aboutUs.tiers.time.month')}</td>
                  </tr>
                  <tr style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
                    <td className="px-4 py-2">{t('aboutUs.tiers.rows.platinum')}</td>
                    <td className="px-4 py-2">5</td>
                    <td className="px-4 py-2">90 {t('aboutUs.tiers.time.days')}</td>
                    <td className="px-4 py-2">{t('aboutUs.tiers.analytics.aiPredictiveCustom')}</td>
                    <td className="px-4 py-2">$29.99/{t('aboutUs.tiers.time.month')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
} 
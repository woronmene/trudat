'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useEffect } from 'react';

export default function AboutUsPidgin() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();
  const { colors } = useTheme();

  // Force language to Pidgin when on this page
  useEffect(() => {
    if (language !== 'Pidgin') {
      setLanguage('Pidgin');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Pidgin') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto mb-4" style={{ borderColor: colors.brand.primary }}></div>
          <p style={{ color: colors.text.primary }}>Loading Pidgin translation...</p>
        </div>
      </div>
    );
  }

  // Helper function to get translation with fallback
  const getTranslation = (key: string, fallback: string) => {
    const translation = t(key);
    return translation === key ? fallback : translation;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#1A1A1A' }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'About TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat na revolutionary survey platform wey combine verified voting with location-based analysis to provide true and actionable information to communities and organizations.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'Wetin be TruDat?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'Wetin "TruDat" Mean')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" mean "True Data" - representing our commitment to provide authentic and verified information through our innovative survey platform.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'True Data Philosophy')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'We believe say true data come from verified sources and real-time analysis, ensuring say every insight wey we provide na accurate and actionable.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Our Mission')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'To democratize data collection and provide communities with verified location-based information wey drive informed decision-making and positive change.')}
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Security and Privacy')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'We commit to protect your information and maintain the integrity of our platform:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Industry standard security practices to protect your data')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'We no share personal information with third parties')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Transparent privacy policies and data protection measures')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/pidgin"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Privacy Policy')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/pidgin"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Data Protection')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/pidgin"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Terms of Service')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Explore Our Plans')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'From free basic features to advanced analytics - we get the perfect plan for your needs.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'View Plan Benefits')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
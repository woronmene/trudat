'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsHI() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Hindi when on this page
  useEffect(() => {
    if (language !== 'Hindi') {
      setLanguage('Hindi');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Hindi') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">हिंदी अनुवाद लोड हो रहा है...</p>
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
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'TruDat के बारे में')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat एक क्रांतिकारी सर्वेक्षण प्लेटफॉर्म है जो सत्यापित मतदान को स्थान-आधारित विश्लेषण के साथ जोड़ता है ताकि समुदायों और संगठनों को सच्ची और कार्रवाई योग्य जानकारी प्रदान की जा सके।')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'TruDat क्या है?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', '"TruDat" का अर्थ')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" का मतलब "सच्चा डेटा" है - हमारे नवीन सर्वेक्षण प्लेटफॉर्म के माध्यम से प्रामाणिक और सत्यापित जानकारी प्रदान करने की हमारी प्रतिबद्धता का प्रतिनिधित्व करता है।')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'सच्चे डेटा का दर्शन')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'हम मानते हैं कि सच्चा डेटा सत्यापित स्रोतों और वास्तविक समय के विश्लेषण से आता है, यह सुनिश्चित करता है कि हम जो भी अंतर्दृष्टि प्रदान करते हैं वह सटीक और कार्रवाई योग्य है।')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'हमारा मिशन')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'डेटा संग्रह को लोकतांत्रिक बनाना और समुदायों को स्थान-आधारित सत्यापित जानकारी प्रदान करना जो सूचित निर्णय लेने और सकारात्मक परिवर्तन को बढ़ावा देता है।')}
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'सुरक्षा और गोपनीयता')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'हम आपकी जानकारी की रक्षा करने और हमारे प्लेटफॉर्म की अखंडता बनाए रखने के लिए प्रतिबद्ध हैं:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'आपके डेटा की सुरक्षा के लिए उद्योग मानक सुरक्षा प्रथाएं')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'हम व्यक्तिगत जानकारी तृतीय पक्षों के साथ साझा नहीं करते')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'पारदर्शी गोपनीयता नीतियां और डेटा सुरक्षा उपाय')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/hi"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'गोपनीयता नीति')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/hi"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'डेटा सुरक्षा')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/hi"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'सेवा की शर्तें')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'हमारी योजनाएं खोजें')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'मुफ्त बुनियादी सुविधाओं से लेकर उन्नत विश्लेषण तक - हमारे पास आपकी आवश्यकताओं के लिए सही योजना है।')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'योजना लाभ देखें')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

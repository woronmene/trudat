'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function $1() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Swahili when on this page
  useEffect(() => {
    if (language !== 'Swahili') {
      setLanguage('Swahili');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Swahili') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Inapakia tafsiri ya Kiswahili...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'Kuhusu TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat ni jukwaa la mapendekezo la kipevu ambalo linaunganisha upigaji kura uliothibitishwa na uchambuzi wa msingi wa eneo ili kutoa maelezo ya kweli na yanayoweza kutekelezwa kwa jamii na mashirika.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'TruDat ni nini?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'Maana ya "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" inamaanisha "Data ya Kweli" - inawakilisha ahadi yetu ya kutoa maelezo ya kweli na yaliyothibitishwa kupitia jukwaa letu la mapendekezo la kipevu.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'Falsafa ya Data ya Kweli')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'Tunaamini kwamba data ya kweli inatoka kwenye vyanzo vilivyothibitishwa na uchambuzi wa wakati halisi, kuhakikisha kwamba kila ufahamu tunayotoa ni sahihi na unaweza kutekelezwa.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Dhamira Yetu')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'Kuunda kidemokrasia ukusanyaji wa data na kutoa jamii maelezo yaliyothibitishwa ya msingi wa eneo ambayo inaongoza uamuzi wa kujulikana na mabadiliko chanya.')}
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Usalama na Faragha')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'Tunajitolea kulinda maelezo yako na kudumisha uadilifu wa jukwaa letu:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Mazoea ya usalama ya kiwango cha tasnia ya kulinda data yako')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'Hatushiriki maelezo ya kibinafsi na wahusika wa tatu')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Sera za faragha za uwazi na hatua za ulinzi wa data')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/sw"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Sera ya Faragha')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/sw"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Ulinzi wa Data')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/sw"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Sheria za Huduma')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Chunguza Mipango Yetu')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'Kutoka kwa vipengele vya msingi vya bure hadi uchambuzi wa hali ya juu - tunayo mpango kamili kwa mahitaji yako.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'Tazama Faida za Mipango')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
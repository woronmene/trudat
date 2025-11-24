'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsKO() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Korean when on this page
  useEffect(() => {
    if (language !== 'Korean') {
      setLanguage('Korean');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Korean') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">한국어 번역 로딩 중...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'TruDat 소개')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat는 검증된 투표와 위치 기반 분석을 결합하여 커뮤니티와 조직에 진실되고 실행 가능한 정보를 제공하는 혁신적인 설문 플랫폼입니다.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'TruDat란?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', '"TruDat"의 의미')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat"는 "진실된 데이터"를 의미하며, 혁신적인 설문 플랫폼을 통해 진정하고 검증된 정보를 제공한다는 우리의 약속을 나타냅니다.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', '진실된 데이터의 철학')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', '진실된 데이터는 검증된 소스와 실시간 분석에서 온다고 믿으며, 우리가 제공하는 모든 통찰이 정확하고 실행 가능하도록 보장합니다.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', '우리의 미션')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', '데이터 수집을 민주화하고 커뮤니티에 위치 기반의 검증된 정보를 제공하여 정보에 기반한 의사결정과 긍정적인 변화를 촉진합니다.')}
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', '보안 및 개인정보')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', '우리는 귀하의 정보를 보호하고 플랫폼의 무결성을 유지하기 위해 노력합니다:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', '업계 표준 보안 관행으로 데이터 보호')}</li>
                <li>• {getTranslation('aboutUs.security.b2', '개인정보를 제3자와 공유하지 않음')}</li>
                <li>• {getTranslation('aboutUs.security.b4', '투명한 개인정보 보호정책 및 데이터 보호 조치')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/ko"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', '개인정보 보호정책')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/ko"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', '데이터 보호')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/ko"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', '서비스 약관')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', '플랜 탐색')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', '무료 기본 기능부터 고급 분석까지 - 귀하의 요구에 맞는 완벽한 플랜이 있습니다.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', '플랜 혜택 보기')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
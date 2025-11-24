'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsRU() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Russian when on this page
  useEffect(() => {
    if (language !== 'Russian') {
      setLanguage('Russian');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Russian') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Загрузка русского перевода...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'О TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat - это революционная платформа для опросов, которая сочетает проверенное голосование с анализом на основе местоположения для предоставления истинной и полезной информации сообществам и организациям.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'Что такое TruDat?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'Значение "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" означает "Истинные Данные" - представляя нашу приверженность предоставлению аутентичной и проверенной информации через нашу инновационную платформу опросов.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'Философия Истинных Данных')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'Мы верим, что истинные данные происходят из проверенных источников и анализа в реальном времени, гарантируя, что каждое понимание, которое мы предоставляем, является точным и полезным.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Наша Миссия')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'Демократизировать сбор данных и предоставлять сообществам проверенную информацию на основе местоположения, которая стимулирует принятие обоснованных решений и позитивные изменения.')}
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Безопасность и Конфиденциальность')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'Мы обязуемся защищать вашу информацию и поддерживать целостность нашей платформы:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Практики безопасности в соответствии со стандартами отрасли для защиты ваших данных')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'Мы не делимся личной информацией с третьими лицами')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Прозрачные политики конфиденциальности и меры защиты данных')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/ru"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Политика Конфиденциальности')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/ru"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Защита Данных')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/ru"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Условия Использования')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Откройте Наши Планы')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'От бесплатных базовых функций до продвинутой аналитики - у нас есть идеальный план для ваших потребностей.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'Посмотреть Преимущества Планов')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
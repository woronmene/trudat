'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsPT() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Portuguese when on this page
  useEffect(() => {
    if (language !== 'Portuguese') {
      setLanguage('Portuguese');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Portuguese') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Carregando tradução portuguesa...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'Sobre TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat é uma plataforma de pesquisa revolucionária que combina votação verificada com análise baseada em localização para fornecer informações verdadeiras e acionáveis para comunidades e organizações.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'O que é TruDat?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'O Significado de "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" significa "Dados Verdadeiros" - representando nosso compromisso de fornecer informações autênticas e verificadas através de nossa plataforma de pesquisa inovadora.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'Filosofia dos Dados Verdadeiros')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'Acreditamos que os dados verdadeiros vêm de fontes verificadas e análises em tempo real, garantindo que cada insight que fornecemos seja preciso e acionável.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Nossa Missão')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'Democratizar a coleta de dados e fornecer às comunidades informações verificadas baseadas em localização que impulsionem a tomada de decisões informadas e a mudança positiva.')}
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Segurança e Privacidade')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'Comprometemo-nos a proteger suas informações e manter a integridade de nossa plataforma:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Práticas de segurança de acordo com os padrões da indústria para proteger seus dados')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'Não compartilhamos informações pessoais com terceiros')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Políticas de privacidade transparentes e medidas de proteção de dados')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/pt"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Política de Privacidade')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/pt"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Proteção de Dados')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/pt"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Termos de Serviço')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Descubra Nossos Planos')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'De funcionalidades básicas gratuitas a análises avançadas - temos o plano perfeito para suas necessidades.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'Ver Benefícios dos Planos')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
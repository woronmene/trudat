'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsES() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Spanish when on this page
  useEffect(() => {
    if (language !== 'Spanish') {
      setLanguage('Spanish');
    }
  }, [language, setLanguage]);

  // Debug logging
  useEffect(() => {
  }, [language, isLoading, t]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Spanish') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Cargando traducción española...</p>
          <p className="text-gray-400 mt-2">Current language: {language}</p>
          <p className="text-gray-400">Loading: {isLoading ? 'Yes' : 'No'}</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'Acerca de TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat es una plataforma de encuestas revolucionaria que combina votación verificada con análisis basado en ubicación para proporcionar información verdadera y accionable a comunidades y organizaciones.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', '¿Qué es TruDat?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'El Significado de "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" significa "Datos Verdaderos" - representando nuestro compromiso de proporcionar información auténtica y verificada a través de nuestra plataforma de encuestas innovadora.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'Filosofía de Datos Verdaderos')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'Creemos que los datos verdaderos provienen de fuentes verificadas y análisis en tiempo real, garantizando que cada insight que proporcionamos sea preciso y accionable.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Nuestra Misión')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'Democratizar la recolección de datos y proporcionar a las comunidades información verificada basada en ubicación que impulse la toma de decisiones informadas y el cambio positivo.')}
              </p>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.howItWorks.title', 'Cómo Funciona')}</h2>
            
            {/* Verified Voting */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.verifiedVoting.title', 'Votación Verificada')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.verifiedVoting.intro', 'Nuestra plataforma asegura que cada voto sea auténtico y verificado a través de múltiples capas de seguridad:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.verifiedVoting.b1', 'Verificación de identidad del votante en tiempo real')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b2', 'Validación basada en ubicación para prevenir votos duplicados')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b3', 'Encriptación segura de todos los datos de votación')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b4', 'Protocolos de votación transparentes para responsabilidad completa')}</li>
                </ul>
              </div>
            </div>

            {/* Location-Based Analytics */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.locationAnalytics.title', 'Análisis Basado en Ubicación')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.locationAnalytics.intro', 'Utilizamos análisis de datos geoespaciales avanzados para proporcionar insights más profundos:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.locationAnalytics.b1', 'Patrones geográficos y tendencias en datos de votación')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b2', 'Análisis demográficos basados en datos de ubicación')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b3', 'Análisis basados en tiempo para predicción de tendencias')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b4', 'Mapas interactivos para exploración visual de datos')}</li>
                </ul>
              </div>
            </div>

            {/* Real-Time Insights */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.realTimeInsights.title', 'Insights en Tiempo Real')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.realTimeInsights.intro', 'Nuestra plataforma proporciona insights y análisis instantáneos:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.realTimeInsights.b1', 'Resultados de votación en vivo y tendencias')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b2', 'Notificaciones inmediatas sobre desarrollos importantes')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b3', 'Dashboards dinámicos para monitoreo continuo')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b4', 'Reportes y resúmenes automatizados')}</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Seguridad y Privacidad')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'Nos comprometemos a proteger su información y mantener la integridad de nuestra plataforma:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Prácticas de seguridad según estándares de la industria para proteger sus datos')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'No compartimos información personal con terceros')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Políticas de privacidad transparentes y medidas de protección de datos')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/es"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Política de Privacidad')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/es"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Protección de Datos')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/es"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Términos de Servicio')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Descubre Nuestros Planes')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'Desde funciones básicas gratuitas hasta análisis avanzados - tenemos el plan perfecto para sus necesidades.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'Ver Beneficios de Planes')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

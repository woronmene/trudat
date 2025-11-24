'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsDE() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to German when on this page
  useEffect(() => {
    if (language !== 'German') {
      setLanguage('German');
    }
  }, [language, setLanguage]);

  // Debug logging
  useEffect(() => {
  }, [language, isLoading, t]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'German') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Deutsche Übersetzung wird geladen...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'Über TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat ist eine revolutionäre Umfrageplattform, die verifiziertes Voting mit standortbasierter Analyse kombiniert, um echte und umsetzbare Erkenntnisse für Gemeinschaften und Organisationen zu liefern.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'Was ist TruDat?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'Die Bedeutung von "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" steht für "Wahre Daten" - was unser Engagement für die Bereitstellung authentischer und verifizierter Informationen durch unsere innovative Umfrageplattform repräsentiert.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'Philosophie der wahren Daten')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'Wir glauben, dass wahre Daten aus verifizierten Quellen und Echtzeit-Analysen stammen, was garantiert, dass jede Erkenntnis, die wir liefern, genau und umsetzbar ist.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Unsere Mission')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'Die Datenerfassung zu demokratisieren und Gemeinschaften mit verifizierten, standortbasierten Informationen zu versorgen, die fundierte Entscheidungsfindung und positiven Wandel fördern.')}
              </p>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.howItWorks.title', 'Wie es funktioniert')}</h2>
            
            {/* Verified Voting */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.verifiedVoting.title', 'Verifiziertes Voting')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.verifiedVoting.intro', 'Unsere Plattform stellt sicher, dass jede Stimme authentisch und durch mehrere Sicherheitsebenen verifiziert ist:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.verifiedVoting.b1', 'Echtzeit-Identitätsverifizierung des Wählers')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b2', 'Standortbasierte Validierung zur Verhinderung von Duplikatstimmen')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b3', 'Sichere Verschlüsselung aller Abstimmungsdaten')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b4', 'Transparente Abstimmungsprotokolle für vollständige Rechenschaftspflicht')}</li>
                </ul>
              </div>
            </div>

            {/* Location-Based Analytics */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.locationAnalytics.title', 'Standortbasierte Analysen')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.locationAnalytics.intro', 'Wir nutzen fortschrittliche Geodatenanalyse, um tiefere Einblicke zu liefern:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.locationAnalytics.b1', 'Geografische Muster und Trends in Abstimmungsdaten')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b2', 'Demografische Analysen basierend auf Standortdaten')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b3', 'Zeitbasierte Analysen für Trendvorhersagen')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b4', 'Interaktive Karten für visuelle Datenexploration')}</li>
                </ul>
              </div>
            </div>

            {/* Real-Time Insights */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.realTimeInsights.title', 'Echtzeit-Einblicke')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.realTimeInsights.intro', 'Unsere Plattform bietet sofortige Einblicke und Analysen:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.realTimeInsights.b1', 'Live-Abstimmungsergebnisse und Trends')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b2', 'Sofortige Benachrichtigungen über wichtige Entwicklungen')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b3', 'Dynamische Dashboards für kontinuierliche Überwachung')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b4', 'Automatisierte Berichte und Zusammenfassungen')}</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Sicherheit und Datenschutz')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'Wir verpflichten uns zum Schutz Ihrer Informationen und zur Aufrechterhaltung der Integrität unserer Plattform:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Sicherheitspraktiken nach Industriestandards zum Schutz Ihrer Daten')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'Keine Weitergabe persönlicher Informationen an Dritte')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Transparente Datenschutzrichtlinien und Datenschutzmaßnahmen')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/de"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Datenschutzerklärung')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/de"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Datenschutz')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/de"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Nutzungsbedingungen')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Entdecken Sie unsere Tarife')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'Von kostenlosen Grundfunktionen bis hin zu erweiterten Analysen - wir haben den perfekten Plan für Ihre Bedürfnisse.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'Tarifvorteile anzeigen')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsFR() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to French when on this page
  useEffect(() => {
    if (language !== 'French') {
      setLanguage('French');
    }
  }, [language, setLanguage]);

  // Debug logging
  useEffect(() => {
  }, [language, isLoading, t]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'French') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Chargement de la traduction française...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'À Propos de TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat est une plateforme de sondage révolutionnaire qui combine le vote vérifié avec l\'analyse basée sur la localisation pour fournir des informations vraies et exploitables aux communautés et organisations.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'Qu\'est-ce que TruDat ?')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'La Signification de "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" signifie "Vraies Données" - représentant notre engagement à fournir des informations authentiques et vérifiées grâce à notre plateforme de sondage innovante.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'Philosophie des Vraies Données')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'Nous croyons que les vraies données proviennent de sources vérifiées et d\'analyses en temps réel, garantissant que chaque insight que nous fournissons est précis et exploitable.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'Notre Mission')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'Démocratiser la collecte de données et fournir aux communautés des informations vérifiées basées sur la localisation qui stimulent la prise de décision éclairée et le changement positif.')}
              </p>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.howItWorks.title', 'Comment Ça Marche')}</h2>
            
            {/* Verified Voting */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.verifiedVoting.title', 'Vote Vérifié')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.verifiedVoting.intro', 'Notre plateforme assure que chaque vote soit authentique et vérifié à travers plusieurs couches de sécurité:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.verifiedVoting.b1', 'Vérification en temps réel de l\'identité du votant')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b2', 'Validation basée sur la localisation pour prévenir les votes dupliqués')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b3', 'Chiffrement sécurisé de toutes les données de vote')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b4', 'Protocoles de vote transparents pour une responsabilité complète')}</li>
                </ul>
              </div>
            </div>

            {/* Location-Based Analytics */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.locationAnalytics.title', 'Analyses Basées sur la Localisation')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.locationAnalytics.intro', 'Nous utilisons des analyses de données géospatiales avancées pour fournir des insights plus profonds:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.locationAnalytics.b1', 'Modèles géographiques et tendances dans les données de vote')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b2', 'Analyses démographiques basées sur les données de localisation')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b3', 'Analyses basées sur le temps pour la prédiction de tendances')}</li>
                  <li>• {getTranslation('aboutUs.locationAnalytics.b4', 'Cartes interactives pour l\'exploration visuelle des données')}</li>
                </ul>
              </div>
            </div>

            {/* Real-Time Insights */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.realTimeInsights.title', 'Insights en Temps Réel')}</h3>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.realTimeInsights.intro', 'Notre plateforme fournit des insights et analyses instantanés:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.realTimeInsights.b1', 'Résultats de vote en direct et tendances')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b2', 'Notifications immédiates sur les développements importants')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b3', 'Tableaux de bord dynamiques pour la surveillance continue')}</li>
                  <li>• {getTranslation('aboutUs.realTimeInsights.b4', 'Rapports et résumés automatisés')}</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'Sécurité et Confidentialité')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'Nous nous engageons à protéger vos informations et à maintenir l\'intégrité de notre plateforme:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'Pratiques de sécurité selon les normes de l\'industrie pour protéger vos données')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'Nous ne partageons pas d\'informations personnelles avec des tiers')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'Politiques de confidentialité transparentes et mesures de protection des données')}</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/fr"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.privacyPolicy.title', 'Politique de Confidentialité')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/fr"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.dataProtection.title', 'Protection des Données')}
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/fr"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {getTranslation('legal.termsOfService.title', 'Conditions d\'utilisation')}
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'Découvrez Nos Forfaits')}</h2>
            <p className="text-gray-300 mb-6">
              {getTranslation('aboutUs.tiers.description', 'Des fonctionnalités de base gratuites aux analyses avancées - nous avons le forfait parfait pour vos besoins.')}
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'Voir les Avantages des Forfaits')}
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

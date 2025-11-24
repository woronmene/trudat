'use client';

import { useSession } from 'next-auth/react';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsIT() {
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Italian when on this page
  useEffect(() => {
    if (language !== 'Italian') {
      setLanguage('Italian');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Italian') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A1A' }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Caricamento traduzione italiana...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">Su TruDat</h2>
            <p className="text-gray-300">
              TruDat è una piattaforma di sondaggi rivoluzionaria che combina il voto verificato con l'analisi basata sulla localizzazione per fornire informazioni vere e utilizzabili a comunità e organizzazioni.
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">Cos'è TruDat?</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">Il Significato di "TruDat"</h3>
                <p className="text-gray-300">
                  "TruDat" significa "Dati Veri" - rappresentando il nostro impegno a fornire informazioni autentiche e verificate attraverso la nostra piattaforma di sondaggi innovativa.
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
                <h3 className="text-xl font-semibold mb-4 text-white">Filosofia dei Dati Veri</h3>
                <p className="text-gray-300">
                  Crediamo che i dati veri provengano da fonti verificate e analisi in tempo reale, garantendo che ogni insight che forniamo sia accurato e utilizzabile.
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">La Nostra Missione</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300">
                Democratizzare la raccolta di dati e fornire alle comunità informazioni verificate basate sulla localizzazione che stimolino il processo decisionale informato e il cambiamento positivo.
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">Sicurezza e Privacy</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: '#2A2A2A' }}>
              <p className="text-gray-300 mb-4">Ci impegniamo a proteggere le vostre informazioni e a mantenere l'integrità della nostra piattaforma:</p>
              <ul className="text-gray-300 space-y-2">
                <li>• Pratiche di sicurezza secondo gli standard del settore per proteggere i vostri dati</li>
                <li>• Non condividiamo informazioni personali con terze parti</li>
                <li>• Moderazione dei contenuti e meccanismi di segnalazione per contenuti inappropriati</li>
                <li>• Politiche sulla privacy trasparenti e misure di protezione dei dati</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/it"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Informativa sulla Privacy
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/it"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Protezione dei Dati
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/it"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Termini di Servizio
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">Scopri i Nostri Piani</h2>
            <p className="text-gray-300 mb-6">
              Dalle funzionalità di base gratuite alle analisi avanzate - abbiamo il piano perfetto per le vostre esigenze.
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                Vedi i Vantaggi dei Piani
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
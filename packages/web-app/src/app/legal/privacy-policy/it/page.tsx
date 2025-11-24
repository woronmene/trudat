'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyIT() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Informativa sulla Privacy
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Introduzione
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                In TruDat, prendiamo sul serio la tua privacy. Questa Informativa sulla Privacy spiega come raccogliamo, utilizziamo, divulghiamo e proteggiamo le tue informazioni quando utilizzi la nostra piattaforma.
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Informazioni che Raccogliamo
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Raccogliamo informazioni che ci fornisci direttamente, come quando crei un account, partecipi a sondaggi o comunichi con noi. Questo può includere:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Informazioni di contatto (nome, indirizzo email, numero di telefono)</li>
                <li className="leading-relaxed">Informazioni dell'account (nome utente, password)</li>
                <li className="leading-relaxed">Contenuti che crei (sondaggi, commenti, risposte)</li>
                <li className="leading-relaxed">Informazioni sulla posizione (quando utilizzi funzionalità basate sulla posizione)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Come Utilizziamo le Tue Informazioni
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Utilizziamo le informazioni raccolte per:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Fornire, mantenere e migliorare i nostri servizi</li>
                <li className="leading-relaxed">Elaborare transazioni e inviare informazioni pertinenti</li>
                <li className="leading-relaxed">Inviare notifiche tecniche, aggiornamenti e messaggi amministrativi</li>
                <li className="leading-relaxed">Rispondere ai tuoi commenti e domande</li>
                <li className="leading-relaxed">Personalizzare la tua esperienza e fornire contenuti pertinenti</li>
                <li className="leading-relaxed">Rilevare, investigare e prevenire attività fraudolente</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Condivisione delle Informazioni
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Non vendiamo, affittiamo o condividiamo le tue informazioni personali con terze parti, eccetto:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Con il tuo consenso esplicito</li>
                <li className="leading-relaxed">Per adempiere agli obblighi legali</li>
                <li className="leading-relaxed">Per proteggere i nostri diritti e la sicurezza</li>
                <li className="leading-relaxed">Con fornitori di servizi che ci aiutano a gestire la nostra piattaforma</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Sicurezza dei Dati
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Implementiamo misure di sicurezza tecniche e organizzative appropriate per proteggere le tue informazioni personali da accesso non autorizzato, modifica, divulgazione o distruzione.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                I Tuoi Diritti
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Hai il diritto di:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Accedere alle tue informazioni personali</li>
                <li className="leading-relaxed">Correggere informazioni inaccurate</li>
                <li className="leading-relaxed">Richiedere la cancellazione delle tue informazioni</li>
                <li className="leading-relaxed">Opporti al trattamento delle tue informazioni</li>
                <li className="leading-relaxed">Portabilità dei dati</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Cookie e Tecnologie Simili
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Utilizziamo cookie e tecnologie simili per migliorare la tua esperienza, analizzare l'utilizzo del sito web e personalizzare i contenuti. Puoi controllare l'utilizzo dei cookie attraverso le impostazioni del tuo browser.
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Contattaci
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Se hai domande su questa Informativa sulla Privacy, contattaci a:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Email: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
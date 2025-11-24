'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionIT() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Protezione dei Dati
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Introduzione
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                In TruDat, siamo impegnati a proteggere i tuoi dati personali e a garantire la tua privacy. Questa politica di protezione dei dati spiega come raccogliamo, utilizziamo e proteggiamo le tue informazioni.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Raccolta dei Dati
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Raccogliamo diversi tipi di dati per migliorare i nostri servizi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Dati personali (nome, email, numero di telefono)</li>
                <li className="leading-relaxed">Dati di localizzazione (quando utilizzi funzionalità basate sulla posizione)</li>
                <li className="leading-relaxed">Dati di utilizzo (come utilizzi la nostra piattaforma)</li>
                <li className="leading-relaxed">Dati dei sondaggi (sondaggi che crei e a cui partecipi)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Elaborazione dei Dati
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Elaboriamo i tuoi dati per i seguenti scopi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Fornire i nostri servizi core</li>
                <li className="leading-relaxed">Migliorare l'esperienza utente</li>
                <li className="leading-relaxed">Inviare notifiche e aggiornamenti</li>
                <li className="leading-relaxed">Rispettare gli obblighi legali</li>
                <li className="leading-relaxed">Prevenire frodi e abusi</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Conservazione dei Dati
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Conserviamo i tuoi dati solo per il tempo necessario a fornire i nostri servizi o rispettare gli obblighi legali. Puoi richiedere la cancellazione dei tuoi dati in qualsiasi momento.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Sicurezza dei Dati
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Implementiamo robuste misure di sicurezza per proteggere i tuoi dati:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Crittografia end-to-end per tutti i dati</li>
                <li className="leading-relaxed">Conformità a GDPR e CCPA</li>
                <li className="leading-relaxed">Misure di sicurezza multilivello</li>
                <li className="leading-relaxed">Audit di sicurezza regolari</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                I Tuoi Diritti
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Hai i seguenti diritti sui tuoi dati:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Accesso ai tuoi dati personali</li>
                <li className="leading-relaxed">Correzione di dati inaccurati</li>
                <li className="leading-relaxed">Richiesta di cancellazione dei tuoi dati</li>
                <li className="leading-relaxed">Opposizione al trattamento dei tuoi dati</li>
                <li className="leading-relaxed">Portabilità dei dati</li>
                <li className="leading-relaxed">Revoca del consenso</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Contattaci
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Se hai domande sulla protezione dei dati, contattaci a:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Email: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
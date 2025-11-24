'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceIT() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Termini di Servizio
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Accettazione dei Termini
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Accedendo o utilizzando TruDat, accetti di rispettare questi Termini di Servizio e tutte le leggi e i regolamenti applicabili. Se non sei d'accordo con una di queste condizioni, ti è vietato utilizzare o accedere a questo sito web.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Licenza d'Uso
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                È concessa l'autorizzazione a utilizzare TruDat temporaneamente per scopi personali e non commerciali. Questa è la concessione di una licenza, non il trasferimento di proprietà, e sotto questa licenza non puoi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Modificare o copiare i materiali</li>
                <li className="leading-relaxed">Utilizzare i materiali per scopi commerciali</li>
                <li className="leading-relaxed">Tentare di decompilare o fare reverse engineering del software su TruDat</li>
                <li className="leading-relaxed">Rimuovere avvisi di copyright o altri avvisi di proprietà dai materiali</li>
                <li className="leading-relaxed">Trasferire i materiali a un'altra persona o "specchiarli" su un altro server</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Responsabilità dell'Utente
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Come utente di TruDat, accetti di:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Fornire informazioni accurate e complete</li>
                <li className="leading-relaxed">Mantenere la sicurezza del tuo account</li>
                <li className="leading-relaxed">Non utilizzare il servizio per scopi illegali</li>
                <li className="leading-relaxed">Non interferire con il corretto funzionamento del servizio</li>
                <li className="leading-relaxed">Non tentare di ottenere accesso non autorizzato a parti del servizio</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Linee Guida sui Contenuti
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Sei responsabile di tutti i contenuti che pubblichi su TruDat. I contenuti non devono:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Violare leggi o regolamenti</li>
                <li className="leading-relaxed">Violare diritti di proprietà intellettuale</li>
                <li className="leading-relaxed">Contenere discorsi di odio o contenuti discriminatori</li>
                <li className="leading-relaxed">Contenere informazioni personali di altri</li>
                <li className="leading-relaxed">Essere spam o pubblicità commerciale</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Risoluzione
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Possiamo terminare o sospendere immediatamente il tuo accesso a TruDat senza preavviso o responsabilità per qualsiasi motivo, incluso senza limitazione se violi i termini.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Modifiche ai Termini
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Ci riserviamo il diritto di modificare questi termini in qualsiasi momento. Informeremo gli utenti di modifiche sostanziali pubblicando i nuovi Termini di Servizio su questa pagina.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Requisiti per il Voto Mobile
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Il voto è disponibile esclusivamente tramite l'app mobile TruDat. I seguenti requisiti devono essere soddisfatti per partecipare ai sondaggi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Il voto è disponibile solo tramite l'app mobile ufficiale TruDat</li>
                <li className="leading-relaxed">I servizi di localizzazione devono essere abilitati sul tuo dispositivo mobile</li>
                <li className="leading-relaxed">I servizi di localizzazione sono necessari per le analisi geografiche</li>
                <li className="leading-relaxed">L'accesso tramite browser web è limitato alla visualizzazione dei risultati dei sondaggi</li>
                <li className="leading-relaxed">I voti senza dati di localizzazione saranno rifiutati</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Contattaci
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Se hai domande su questi Termini di Servizio, contattaci a:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Email: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
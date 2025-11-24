'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceDE() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Nutzungsbedingungen
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Zustimmung zu den Bedingungen
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Durch den Zugriff auf oder die Nutzung von TruDat stimmen Sie zu, sich an diese Nutzungsbedingungen und alle geltenden Gesetze und Vorschriften zu halten. Wenn Sie mit einer dieser Bedingungen nicht einverstanden sind, ist es Ihnen untersagt, diese Website zu nutzen oder darauf zuzugreifen.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Nutzungslizenz
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Es wird die Erlaubnis erteilt, TruDat vorübergehend für persönliche, nicht-kommerzielle Zwecke zu nutzen. Dies ist die Gewährung einer Lizenz, nicht die Übertragung eines Eigentums, und unter dieser Lizenz dürfen Sie nicht:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Die Materialien modifizieren oder kopieren</li>
                <li className="leading-relaxed">Die Materialien für kommerzielle Zwecke verwenden</li>
                <li className="leading-relaxed">Versuchen, Software auf TruDat zu dekompilieren oder reverse zu engineerieren</li>
                <li className="leading-relaxed">Urheberrechts- oder andere Eigentumsvermerke aus den Materialien entfernen</li>
                <li className="leading-relaxed">Die Materialien an eine andere Person übertragen oder auf einem anderen Server "spiegeln"</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Benutzerverantwortlichkeiten
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Als Benutzer von TruDat stimmen Sie zu:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Genaue und vollständige Informationen bereitzustellen</li>
                <li className="leading-relaxed">Die Sicherheit Ihres Kontos zu gewährleisten</li>
                <li className="leading-relaxed">Den Dienst nicht für illegale Zwecke zu verwenden</li>
                <li className="leading-relaxed">Die ordnungsgemäße Funktionsweise des Dienstes nicht zu beeinträchtigen</li>
                <li className="leading-relaxed">Nicht zu versuchen, unbefugten Zugriff auf Teile des Dienstes zu erlangen</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Inhaltsrichtlinien
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Sie sind für alle Inhalte verantwortlich, die Sie auf TruDat veröffentlichen. Inhalte dürfen nicht:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Gesetze oder Vorschriften verletzen</li>
                <li className="leading-relaxed">Geistige Eigentumsrechte verletzen</li>
                <li className="leading-relaxed">Hassrede oder diskriminierende Inhalte enthalten</li>
                <li className="leading-relaxed">Persönliche Informationen anderer enthalten</li>
                <li className="leading-relaxed">Spam oder kommerzielle Werbung sein</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kündigung
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir können Ihren Zugang zu TruDat sofort ohne vorherige Ankündigung oder Haftung aus jedem Grund beenden oder aussetzen, einschließlich ohne Einschränkung, wenn Sie gegen die Bedingungen verstoßen.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Änderungen der Bedingungen
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir behalten uns das Recht vor, diese Bedingungen jederzeit zu ändern. Wir werden Benutzer über wesentliche Änderungen informieren, indem wir die neuen Nutzungsbedingungen auf dieser Seite veröffentlichen.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Anforderungen für Mobile Voting
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Das Voting ist ausschließlich über die TruDat Mobile App verfügbar. Die folgenden Anforderungen müssen erfüllt sein, um an Umfragen teilzunehmen:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Voting ist nur über die offizielle TruDat Mobile App verfügbar</li>
                <li className="leading-relaxed">Standortdienste müssen auf Ihrem Mobilgerät aktiviert sein</li>
                <li className="leading-relaxed">Standortdienste sind für geografische Analysen erforderlich</li>
                <li className="leading-relaxed">Web-Browser-Zugriff ist auf die Anzeige von Umfrageergebnissen beschränkt</li>
                <li className="leading-relaxed">Abstimmungen ohne Standortdaten werden abgelehnt</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kontaktieren Sie uns
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wenn Sie Fragen zu diesen Nutzungsbedingungen haben, kontaktieren Sie uns bitte unter:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  E-Mail: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
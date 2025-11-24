'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionDE() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Datenschutz
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Einführung
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Bei TruDat sind wir verpflichtet, Ihre persönlichen Daten zu schützen und Ihre Privatsphäre zu gewährleisten. Diese Datenschutzrichtlinie erklärt, wie wir Ihre Informationen sammeln, verwenden und schützen.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Datensammlung
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir sammeln verschiedene Arten von Daten, um unsere Dienste zu verbessern:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Persönliche Daten (Name, E-Mail, Telefonnummer)</li>
                <li className="leading-relaxed">Standortdaten (bei Nutzung standortbasierter Funktionen)</li>
                <li className="leading-relaxed">Nutzungsdaten (wie Sie unsere Plattform verwenden)</li>
                <li className="leading-relaxed">Umfragedaten (Umfragen, die Sie erstellen und an denen Sie teilnehmen)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Datenverarbeitung
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir verarbeiten Ihre Daten für folgende Zwecke:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Bereitstellung unserer Kernservices</li>
                <li className="leading-relaxed">Verbesserung der Benutzererfahrung</li>
                <li className="leading-relaxed">Versendung von Benachrichtigungen und Updates</li>
                <li className="leading-relaxed">Einhaltung gesetzlicher Verpflichtungen</li>
                <li className="leading-relaxed">Verhinderung von Betrug und Missbrauch</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Datenaufbewahrung
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir behalten Ihre Daten so lange auf, wie es für die Bereitstellung unserer Dienste oder die Einhaltung gesetzlicher Verpflichtungen erforderlich ist. Sie können jederzeit die Löschung Ihrer Daten beantragen.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Datensicherheit
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir implementieren starke Sicherheitsmaßnahmen zum Schutz Ihrer Daten:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Ende-zu-Ende-Verschlüsselung für alle Daten</li>
                <li className="leading-relaxed">Einhaltung von GDPR und CCPA</li>
                <li className="leading-relaxed">Mehrschichtige Sicherheitsmaßnahmen</li>
                <li className="leading-relaxed">Regelmäßige Sicherheitsüberprüfungen</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Ihre Rechte
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Sie haben folgende Rechte bezüglich Ihrer Daten:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Zugang zu Ihren persönlichen Daten</li>
                <li className="leading-relaxed">Korrektur ungenauer Daten</li>
                <li className="leading-relaxed">Beantragung der Löschung Ihrer Daten</li>
                <li className="leading-relaxed">Widerspruch gegen die Verarbeitung Ihrer Daten</li>
                <li className="leading-relaxed">Datenübertragbarkeit</li>
                <li className="leading-relaxed">Widerruf der Einwilligung</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kontaktieren Sie uns
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wenn Sie Fragen zum Datenschutz haben, kontaktieren Sie uns bitte unter:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  E-Mail: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
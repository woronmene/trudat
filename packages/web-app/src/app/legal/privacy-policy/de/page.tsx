'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyDE() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Datenschutzerklärung
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Einführung
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Bei TruDat nehmen wir Ihre Privatsphäre ernst. Diese Datenschutzerklärung erklärt, wie wir Ihre Informationen sammeln, verwenden, offenlegen und schützen, wenn Sie unsere Plattform nutzen.
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Informationen, die wir sammeln
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir sammeln Informationen, die Sie uns direkt zur Verfügung stellen, wie z.B. wenn Sie ein Konto erstellen, an Umfragen teilnehmen oder mit uns kommunizieren. Dies kann umfassen:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kontaktinformationen (Name, E-Mail-Adresse, Telefonnummer)</li>
                <li className="leading-relaxed">Kontoinformationen (Benutzername, Passwort)</li>
                <li className="leading-relaxed">Von Ihnen erstellte Inhalte (Umfragen, Kommentare, Antworten)</li>
                <li className="leading-relaxed">Standortinformationen (bei Nutzung standortbasierter Funktionen)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Wie wir Ihre Informationen verwenden
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir verwenden die gesammelten Informationen für:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Bereitstellung, Wartung und Verbesserung unserer Dienste</li>
                <li className="leading-relaxed">Verarbeitung von Transaktionen und Versand relevanter Informationen</li>
                <li className="leading-relaxed">Versand technischer Mitteilungen, Updates und administrativer Nachrichten</li>
                <li className="leading-relaxed">Beantwortung Ihrer Kommentare und Fragen</li>
                <li className="leading-relaxed">Personalisierung Ihrer Erfahrung und Bereitstellung relevanter Inhalte</li>
                <li className="leading-relaxed">Erkennung, Untersuchung und Verhinderung betrügerischer Aktivitäten</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Weitergabe von Informationen
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir verkaufen, vermieten oder teilen Ihre persönlichen Informationen nicht mit Dritten, außer:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Mit Ihrer ausdrücklichen Zustimmung</li>
                <li className="leading-relaxed">Zur Erfüllung gesetzlicher Verpflichtungen</li>
                <li className="leading-relaxed">Zum Schutz unserer Rechte und Sicherheit</li>
                <li className="leading-relaxed">Mit Dienstleistern, die uns beim Betrieb unserer Plattform helfen</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Datensicherheit
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir implementieren angemessene technische und organisatorische Sicherheitsmaßnahmen zum Schutz Ihrer persönlichen Informationen vor unbefugtem Zugriff, Änderung, Offenlegung oder Zerstörung.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Ihre Rechte
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Sie haben das Recht:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Auf Ihre persönlichen Informationen zuzugreifen</li>
                <li className="leading-relaxed">Ungenaue Informationen zu korrigieren</li>
                <li className="leading-relaxed">Löschung Ihrer Informationen zu beantragen</li>
                <li className="leading-relaxed">Der Verarbeitung Ihrer Informationen zu widersprechen</li>
                <li className="leading-relaxed">Datenübertragbarkeit</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Cookies und ähnliche Technologien
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Wir verwenden Cookies und ähnliche Technologien, um Ihre Erfahrung zu verbessern, die Nutzung der Website zu analysieren und Inhalte zu personalisieren. Sie können die Verwendung von Cookies über die Einstellungen Ihres Browsers steuern.
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kontaktieren Sie uns
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Wenn Sie Fragen zu dieser Datenschutzerklärung haben, kontaktieren Sie uns bitte unter:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  E-Mail: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
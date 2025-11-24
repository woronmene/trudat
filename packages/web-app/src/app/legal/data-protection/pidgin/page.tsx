'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionPidgin() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Data Protection
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Introduction
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                For TruDat, we dey committed to protect your personal data and ensure your privacy. This data protection policy dey explain how we dey collect, use and protect your information.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Data Collection
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey collect different types of data to improve our services:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Personal data (name, email, phone number)</li>
                <li className="leading-relaxed">Location data (when you dey use location-based features)</li>
                <li className="leading-relaxed">Usage data (how you dey use our platform)</li>
                <li className="leading-relaxed">Survey data (surveys wey you dey create and participate in)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Data Processing
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey process your data for the following purposes:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Provide our core services</li>
                <li className="leading-relaxed">Improve user experience</li>
                <li className="leading-relaxed">Send notifications and updates</li>
                <li className="leading-relaxed">Comply with legal obligations</li>
                <li className="leading-relaxed">Prevent fraud and abuse</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Data Retention
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey keep your data only for the time wey dey necessary to provide our services or comply with legal obligations. You fit request deletion of your data at any time.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Data Security
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey implement robust security measures to protect your data:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">End-to-end encryption for all data</li>
                <li className="leading-relaxed">Compliance with GDPR and CCPA</li>
                <li className="leading-relaxed">Multi-layered security measures</li>
                <li className="leading-relaxed">Regular security audits</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Your Rights
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                You get the following rights regarding your data:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Access your personal data</li>
                <li className="leading-relaxed">Correct inaccurate data</li>
                <li className="leading-relaxed">Request deletion of your data</li>
                <li className="leading-relaxed">Object to processing of your data</li>
                <li className="leading-relaxed">Data portability</li>
                <li className="leading-relaxed">Withdraw consent</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Contact Us
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                If you get questions about data protection, contact us at:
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
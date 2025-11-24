'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyPidgin() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Privacy Policy
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Introduction
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                For TruDat, we dey take your privacy serious. This Privacy Policy dey explain how we dey collect, use, share and protect your information when you dey use our platform.
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Information We Dey Collect
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey collect information wey you dey give us directly, like when you dey create account, dey participate for surveys or dey communicate with us. This fit include:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Contact information (name, email address, phone number)</li>
                <li className="leading-relaxed">Account information (username, password)</li>
                <li className="leading-relaxed">Content wey you dey create (surveys, comments, responses)</li>
                <li className="leading-relaxed">Location information (when you dey use location-based features)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                How We Dey Use Your Information
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey use the information wey we collect for:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Provide, maintain and improve our services</li>
                <li className="leading-relaxed">Process transactions and send relevant information</li>
                <li className="leading-relaxed">Send technical notifications, updates and administrative messages</li>
                <li className="leading-relaxed">Answer your comments and questions</li>
                <li className="leading-relaxed">Personalize your experience and provide relevant content</li>
                <li className="leading-relaxed">Detect, investigate and prevent fraudulent activities</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Sharing Information
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                We no dey sell, rent or share your personal information with third parties, except:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">With your explicit consent</li>
                <li className="leading-relaxed">To fulfill legal obligations</li>
                <li className="leading-relaxed">To protect our rights and security</li>
                <li className="leading-relaxed">With service providers wey dey help us operate our platform</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Data Security
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey implement appropriate technical and organizational security measures to protect your personal information from unauthorized access, modification, disclosure or destruction.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Your Rights
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                You get right to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Access your personal information</li>
                <li className="leading-relaxed">Correct inaccurate information</li>
                <li className="leading-relaxed">Request deletion of your information</li>
                <li className="leading-relaxed">Object to processing of your information</li>
                <li className="leading-relaxed">Data portability</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Cookies and Similar Technologies
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey use cookies and similar technologies to improve your experience, analyze website usage and personalize content. You fit control cookie usage through your browser settings.
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Contact Us
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                If you get questions about this Privacy Policy, contact us at:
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
'use client';

import React from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import SmartLanguagePage from '@/components/SmartLanguagePage';

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <SmartLanguagePage pageType="privacy-policy">
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <div className="container mx-auto px-4 py-8 pt-24">
          <div className="max-w-4xl mx-auto rounded-lg shadow-lg p-8" style={{ backgroundColor: colors.background.card, position: 'relative', zIndex: 1 }}>
            <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>
              Privacy Policy
            </h1>
            
            <div className="prose prose-lg max-w-none">
              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Information We Collect
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We collect information that you provide to us directly, such as when you create an account, 
                  participate in polls, or communicate with us. This may include:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Contact information (name, email address, phone number)</li>
                  <li>Account information (username, password)</li>
                  <li>Content you create (polls, comments, responses)</li>
                  <li>Location information (when using location-based features)</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  How We Use Your Information
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We use the information we collect to:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Provide, maintain, and improve our services</li>
                  <li>Process transactions and send related information</li>
                  <li>Send technical communications, updates, and administrative messages</li>
                  <li>Respond to your comments and questions</li>
                  <li>Personalize your experience and provide relevant content</li>
                  <li>Detect, investigate, and prevent fraudulent activities</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Sharing Information
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We do not sell, rent, or share your personal information with third parties, except:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>With your explicit consent</li>
                  <li>To comply with legal obligations</li>
                  <li>To protect our rights and security</li>
                  <li>With service providers who help us operate our platform</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Data Security
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We implement appropriate technical and organizational security measures to protect 
                  your personal information against unauthorized access, alteration, disclosure, or destruction.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Your Rights
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  You have the right to:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Access your personal information</li>
                  <li>Correct inaccurate information</li>
                  <li>Request deletion of your information</li>
                  <li>Object to processing of your information</li>
                  <li>Data portability</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Cookies and Similar Technologies
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We use cookies and similar technologies to improve your experience, analyze site usage 
                  and personalize content. You can control cookie usage through your browser settings.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Changes to This Policy
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We may update this Privacy Policy from time to time. We will notify you of significant 
                  changes by sending a notice to the email address associated with your account or by 
                  posting a notice on our website.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Contact
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  If you have questions about this Privacy Policy or our privacy practices, 
                  contact us at:
                </p>
                <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                  <p style={{ color: colors.text.secondary }}>
                    <strong>Email:</strong> privacy@trudat.ai
                  </p>
                </div>
              </section>

              <div className="mt-8 pt-6" style={{ borderTopColor: colors.ui.border, borderTopWidth: '1px' }}>
                <p className="text-sm" style={{ color: colors.text.tertiary }}>
                  <strong>Last updated:</strong> October 16, 2025
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SmartLanguagePage>
  );
} 
'use client';

import React from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import SmartLanguagePage from '@/components/SmartLanguagePage';

export default function TermsOfServicePage() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <SmartLanguagePage pageType="terms-of-service">
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <div className="container mx-auto px-4 py-8 pt-24">
          <div className="max-w-4xl mx-auto rounded-lg shadow-lg p-8" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px', position: 'relative', zIndex: 1 }}>
            <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>
              Terms of Service
            </h1>
            
            <div className="prose prose-lg max-w-none">
              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Acceptance of Terms
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  By using our services, you agree to comply with these Terms of Service. 
                  These terms establish the rules and guidelines for using our platform, 
                  including your rights and responsibilities as a user.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Service Description
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  TruDat provides a platform for creating and participating in polls, surveys, 
                  and data collection activities. Our services include:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Poll creation and management tools</li>
                  <li>Voting and response collection</li>
                  <li>Analytics and data visualization</li>
                  <li>Location-based features</li>
                  <li>Community engagement tools</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  User Accounts
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  To access certain features, you must create an account. You are responsible for:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Maintaining the confidentiality of your account credentials</li>
                  <li>All activities that occur under your account</li>
                  <li>Providing accurate and complete information</li>
                  <li>Updating your account information as needed</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Acceptable Use
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  You agree not to use our services to:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Infringe on the rights of others</li>
                  <li>Create content that is harmful, offensive, or inappropriate</li>
                  <li>Attempt to gain unauthorized access to our systems</li>
                  <li>Interfere with the proper functioning of our platform</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Content and Intellectual Property
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  You retain ownership of content you create, but grant us a license to use, 
                  display, and distribute your content in connection with our services. 
                  You represent that you have the right to grant this license.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Privacy and Data Protection
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  Your privacy is important to us. Our collection and use of personal information 
                  is governed by our Privacy Policy, which is incorporated into these terms by reference.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Subscription and Payment
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  Some features require a paid subscription. By subscribing, you agree to:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Pay all fees associated with your subscription</li>
                  <li>Provide accurate billing information</li>
                  <li>Authorize recurring charges</li>
                  <li>Cancel your subscription according to our cancellation policy</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Limitation of Liability
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  To the maximum extent permitted by law, TruDat shall not be liable for any 
                  indirect, incidental, special, consequential, or punitive damages arising 
                  from your use of our services.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Termination
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We may terminate or suspend your account at any time for violation of these terms. 
                  You may also terminate your account at any time by contacting us.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Changes to Terms
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We may update these Terms of Service from time to time. We will notify you of 
                  significant changes by posting a notice on our website or sending you an email.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Contact Information
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  If you have questions about these Terms of Service, contact us at:
                </p>
                <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                  <p style={{ color: colors.text.secondary }}>
                    <strong>Email:</strong> legal@trudat.ai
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
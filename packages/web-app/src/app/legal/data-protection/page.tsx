'use client';

import React from 'react';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import SmartLanguagePage from '@/components/SmartLanguagePage';

export default function DataProtectionPage() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <SmartLanguagePage pageType="data-protection">
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <div className="container mx-auto px-4 py-8 pt-24">
          <div className="max-w-4xl mx-auto rounded-lg shadow-lg p-8" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px', position: 'relative', zIndex: 1 }}>
            <h1 className="text-3xl font-bold mb-6" style={{ color: colors.text.primary }}>
              Data Protection
            </h1>
            
            <div className="prose prose-lg max-w-none">
              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Our Commitment to Data Protection
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We are committed to protecting your data in accordance with applicable data protection laws. 
                  We implement appropriate technical and organizational measures to ensure the security of your data.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Legal Basis for Processing
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We process your personal data based on the following legal grounds:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li><strong>Consent:</strong> When you explicitly agree to our processing activities</li>
                  <li><strong>Contract:</strong> To fulfill our obligations under our service agreement</li>
                  <li><strong>Legitimate Interest:</strong> To improve our services and prevent fraud</li>
                  <li><strong>Legal Obligation:</strong> To comply with applicable laws and regulations</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Data Security Measures
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We implement comprehensive security measures to protect your data:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>End-to-end encryption for data transmission</li>
                  <li>Secure data storage with industry-standard encryption</li>
                  <li>Regular security audits and vulnerability assessments</li>
                  <li>Access controls and authentication mechanisms</li>
                  <li>Employee training on data protection practices</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Your Data Protection Rights
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  Under applicable data protection laws, you have the following rights:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li><strong>Right of Access:</strong> Request information about what data we hold about you</li>
                  <li><strong>Right of Rectification:</strong> Request correction of inaccurate data</li>
                  <li><strong>Right of Erasure:</strong> Request deletion of your personal data</li>
                  <li><strong>Right to Restrict Processing:</strong> Limit how we use your data</li>
                  <li><strong>Right to Data Portability:</strong> Receive your data in a structured format</li>
                  <li><strong>Right to Object:</strong> Object to certain types of processing</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Data Retention
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We retain your personal data only for as long as necessary to:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Provide our services to you</li>
                  <li>Comply with legal obligations</li>
                  <li>Resolve disputes and enforce agreements</li>
                  <li>Maintain security and prevent fraud</li>
                </ul>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  When data is no longer needed, we securely delete or anonymize it.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  International Data Transfers
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  Your data may be transferred to and processed in countries other than your own. 
                  We ensure that such transfers comply with applicable data protection laws through:
                </p>
                <ul className="list-disc pl-6 mb-4" style={{ color: colors.text.secondary }}>
                  <li>Adequacy decisions by relevant authorities</li>
                  <li>Standard contractual clauses</li>
                  <li>Binding corporate rules</li>
                  <li>Other appropriate safeguards</li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Third-Party Data Processors
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We may use third-party service providers to help us operate our platform. 
                  These providers are carefully selected and bound by data protection agreements 
                  that require them to protect your data to the same standards we do.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Data Breach Notification
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  In the unlikely event of a data breach that affects your personal data, 
                  we will notify you and relevant authorities in accordance with applicable laws. 
                  Our incident response team is trained to handle such situations promptly and effectively.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Contact Our Data Protection Officer
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  If you have questions about our data protection practices or wish to exercise 
                  your rights, contact our Data Protection Officer:
                </p>
                <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                  <p style={{ color: colors.text.secondary }}>
                    <strong>Email:</strong> dpo@trudat.ai
                  </p>
                </div>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold mb-4" style={{ color: colors.text.primary }}>
                  Updates to This Policy
                </h2>
                <p className="mb-4" style={{ color: colors.text.secondary }}>
                  We may update this Data Protection Policy from time to time to reflect changes 
                  in our practices or applicable laws. We will notify you of significant changes 
                  and provide you with the opportunity to review the updated policy.
                </p>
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
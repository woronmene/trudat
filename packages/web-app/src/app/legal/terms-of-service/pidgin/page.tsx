'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServicePidgin() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Terms of Service
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Agreement to Terms
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                By accessing or using TruDat, you dey agree to follow these Terms of Service and all applicable laws and regulations. If you no dey agree with any of these conditions, you dey forbidden to use or access this website.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Use License
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Permission dey granted to use TruDat temporarily for personal, non-commercial purposes. This na grant of license, no be transfer of ownership, and under this license you no fit:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Modify or copy the materials</li>
                <li className="leading-relaxed">Use materials for commercial purposes</li>
                <li className="leading-relaxed">Try to decompile or reverse engineer software on TruDat</li>
                <li className="leading-relaxed">Remove copyright or other ownership notices from materials</li>
                <li className="leading-relaxed">Transfer materials to another person or "mirror" on another server</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                User Responsibilities
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                As user of TruDat, you dey agree to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Provide accurate and complete information</li>
                <li className="leading-relaxed">Maintain security of your account</li>
                <li className="leading-relaxed">No use service for illegal purposes</li>
                <li className="leading-relaxed">No interfere with proper functioning of service</li>
                <li className="leading-relaxed">No try to get unauthorized access to parts of service</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Content Guidelines
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                You dey responsible for all content wey you dey post on TruDat. Content no must:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Violate laws or regulations</li>
                <li className="leading-relaxed">Violate intellectual property rights</li>
                <li className="leading-relaxed">Contain hate speech or discriminatory content</li>
                <li className="leading-relaxed">Contain personal information of others</li>
                <li className="leading-relaxed">Be spam or commercial advertising</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Termination
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                We fit terminate or suspend your access to TruDat immediately without prior notice or liability for any reason, including but no limited to if you violate the terms.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Changes to Terms
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                We dey reserve the right to modify these terms at any time. We go notify users about substantial changes by posting new Terms of Service on this page.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Mobile Voting Requirements
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Voting dey available exclusively through TruDat mobile app. The following requirements must dey met to participate in surveys:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Voting dey available only through official TruDat mobile app</li>
                <li className="leading-relaxed">Location services must dey enabled on your mobile device</li>
                <li className="leading-relaxed">Location services dey required for geographical analysis</li>
                <li className="leading-relaxed">Web browser access dey limited to viewing survey results</li>
                <li className="leading-relaxed">Votes without location data go dey rejected</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Contact Us
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                If you get questions about these Terms of Service, contact us at:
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
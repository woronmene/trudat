import React from 'react';

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Terms of Service</h1>
        
        <div className="prose prose-blue max-w-none">
          <p className="text-lg text-gray-700 mb-6">
            Last updated: {new Date().toLocaleDateString()}
          </p>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Agreement to Terms</h2>
            <p className="text-gray-700">
              Welcome to trudat. By accessing our website and using our polling and analytics platform, you agree to these Terms of Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. User Accounts</h2>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>You must complete the registration process to create an account</li>
              <li>You are responsible for maintaining the confidentiality of your account</li>
              <li>You must provide accurate and complete information</li>
              <li>One person or legal entity may not maintain more than one account</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. Poll Creation and Usage</h2>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Users must verify their email and phone number to create polls</li>
              <li>Poll creation limits vary by subscription tier</li>
              <li>Users are responsible for the content of their polls</li>
              <li>Polls must not violate any applicable laws or regulations</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Subscription Tiers</h2>
            <p className="text-gray-700 mb-4">
              trudat offers different subscription tiers with varying features and limitations:
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>BRONZE (Basic): Limited features and analytics access</li>
              <li>SILVER: Enhanced features with basic analytics</li>
              <li>GOLD: Advanced features with extended analytics</li>
              <li>PLATINUM: Full feature access with comprehensive analytics</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Prohibited Activities</h2>
            <p className="text-gray-700 mb-4">
              Users may not:
            </p>
            <ul className="list-disc pl-6 text-gray-700 mb-4">
              <li>Create polls containing illegal or harmful content</li>
              <li>Manipulate poll results or voting</li>
              <li>Use automated systems to create or vote in polls</li>
              <li>Impersonate other users or entities</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Termination</h2>
            <p className="text-gray-700">
              We reserve the right to terminate or suspend your account and access to our services at our sole discretion, without notice, for conduct that we believe violates these Terms of Service or is harmful to other users, us, or third parties, or for any other reason.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Contact Us</h2>
            <p className="text-gray-700">
              If you have any questions about these Terms of Service, please contact us at:
              <br />
              Email: legal@trudat.com
              <br />
              Address: [Your Business Address]
            </p>
          </section>
        </div>
      </div>
    </div>
  );
} 
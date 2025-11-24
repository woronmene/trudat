#!/usr/bin/env node

/**
 * Legal Content Migration Script
 * 
 * This script migrates hardcoded legal content to the database
 * and ensures all languages have proper content.
 */

import { MongoClient } from 'mongodb';
import { LegalPage, LanguageCode, LEGAL_PAGE_TITLES } from '../src/lib/legal-content';

const LEGAL_HTML: Record<LegalPage, string> = {
  'privacy-policy': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Privacy Policy</h1>
        <p class="text-gray-300 leading-relaxed">
          At TruDat, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Information We Collect</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          We collect information that you provide directly to us, including:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Account information (name, email, password)</li>
          <li class="leading-relaxed">Profile information</li>
          <li class="leading-relaxed">Content you submit to our platform</li>
          <li class="leading-relaxed">Communications with us</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">How We Use Your Information</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          We use the information we collect to:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Provide and maintain our services</li>
          <li class="leading-relaxed">Process your transactions</li>
          <li class="leading-relaxed">Send you technical notices and support messages</li>
          <li class="leading-relaxed">Communicate with you about products, services, and events</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Information Sharing</h2>
        <p class="text-gray-300 leading-relaxed">
          We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, except as described in this policy.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Data Security</h2>
        <p class="text-gray-300 leading-relaxed">
          We implement appropriate security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          If you have any questions about this Privacy Policy, please contact us at:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Email: privacy@trudat.com</li>
          <li class="leading-relaxed">Phone: [Your Phone Number]</li>
          <li class="leading-relaxed">Address: [Your Business Address]</li>
        </ul>
      </section>
    </div>
  `,

  'terms-of-service': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Terms of Service</h1>
        <p class="text-gray-300 leading-relaxed">
          Welcome to TruDat. These Terms of Service govern your use of our platform.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Acceptance of Terms</h2>
        <p class="text-gray-300 leading-relaxed">
          By accessing and using TruDat, you accept and agree to be bound by the terms and provision of this agreement.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Use License</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          Permission is granted to temporarily download one copy of TruDat per device for personal, non-commercial transitory viewing only.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Disclaimer</h2>
        <p class="text-gray-300 leading-relaxed">
          The materials on TruDat are provided on an 'as is' basis. TruDat makes no warranties, expressed or implied, and hereby disclaims and negates all other warranties.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Limitations</h2>
        <p class="text-gray-300 leading-relaxed">
          In no event shall TruDat or its suppliers be liable for any damages arising out of the use or inability to use the materials on TruDat.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Information</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          If you have any questions about these Terms of Service, please contact us at:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Email: legal@trudat.com</li>
          <li class="leading-relaxed">Phone: [Your Phone Number]</li>
          <li class="leading-relaxed">Address: [Your Business Address]</li>
        </ul>
      </section>
    </div>
  `,

  'data-protection': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Data Protection</h1>
        <p class="text-gray-300 leading-relaxed">
          TruDat is committed to protecting your personal data in accordance with the General Data Protection Regulation (GDPR) and other applicable laws.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Your Rights</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          Under GDPR, you have the following rights regarding your personal data:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Right to access your personal data</li>
          <li class="leading-relaxed">Right to rectify inaccurate data</li>
          <li class="leading-relaxed">Right to erase your data</li>
          <li class="leading-relaxed">Right to restrict processing</li>
          <li class="leading-relaxed">Right to data portability</li>
          <li class="leading-relaxed">Right to object to processing</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Data Processing</h2>
        <p class="text-gray-300 leading-relaxed">
          We process your personal data only for legitimate purposes and in accordance with applicable data protection laws.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          For data protection inquiries, please contact us at:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Email: privacy@trudat.com</li>
          <li class="leading-relaxed">Phone: [Your Phone Number]</li>
          <li class="leading-relaxed">Address: [Your Business Address]</li>
        </ul>
      </section>
    </div>
  `,

  'cookies': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Cookie Policy</h1>
        <p class="text-gray-300 leading-relaxed">
          This Cookie Policy explains how TruDat uses cookies and similar technologies.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">What Are Cookies</h2>
        <p class="text-gray-300 leading-relaxed">
          Cookies are small text files that are placed on your device when you visit our website. They help us provide you with a better experience.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">How We Use Cookies</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          We use cookies to:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Remember your preferences and settings</li>
          <li class="leading-relaxed">Analyze how you use our website</li>
          <li class="leading-relaxed">Improve our services and user experience</li>
          <li class="leading-relaxed">Provide personalized content</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Types of Cookies</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          We use the following types of cookies:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Essential cookies - necessary for website functionality</li>
          <li class="leading-relaxed">Analytics cookies - help us understand website usage</li>
          <li class="leading-relaxed">Preference cookies - remember your choices</li>
          <li class="leading-relaxed">Marketing cookies - used for targeted advertising</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Managing Cookies</h2>
        <p class="text-gray-300 leading-relaxed">
          You can control and manage cookies through your browser settings. However, disabling cookies may affect the functionality of our website.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          If you have questions about our use of cookies, please contact us at:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Email: privacy@trudat.com</li>
          <li class="leading-relaxed">Phone: [Your Phone Number]</li>
          <li class="leading-relaxed">Address: [Your Business Address]</li>
        </ul>
      </section>
    </div>
  `,

  'accessibility': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Accessibility Statement</h1>
        <p class="text-gray-300 leading-relaxed">
          TruDat is committed to ensuring digital accessibility for people of all abilities. We strive to continually improve the user experience for everyone and apply relevant accessibility standards.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Conformance Status</h2>
        <p class="text-gray-300 leading-relaxed">
          We aim to conform to the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA. These guidelines explain how to make web content more accessible for people with disabilities.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Accessibility Features</h2>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Keyboard navigation support</li>
          <li class="leading-relaxed">Screen reader compatibility</li>
          <li class="leading-relaxed">Alternative text for images</li>
          <li class="leading-relaxed">Resizable text</li>
          <li class="leading-relaxed">High contrast mode</li>
          <li class="leading-relaxed">Clear navigation structure</li>
          <li class="leading-relaxed">Descriptive link text</li>
          <li class="leading-relaxed">Proper heading hierarchy</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
        <p class="text-gray-300 mb-4 leading-relaxed">
          We welcome your feedback on the accessibility of our website. If you encounter any accessibility barriers, please contact us:
        </p>
        <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
          <li class="leading-relaxed">Email: accessibility@trudat.com</li>
          <li class="leading-relaxed">Phone: [Your Phone Number]</li>
          <li class="leading-relaxed">Address: [Your Business Address]</li>
        </ul>
      </section>
    </div>
  `,
};

const SUPPORTED_LANGUAGES: LanguageCode[] = [
  'en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'ja', 'ko', 'zh', 'ar', 'hi', 'pidgin', 'sw', 'he'
];

async function migrateLegalContent() {
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db();
    const collection = db.collection('systemConfig');
    
    const pages: LegalPage[] = ['privacy-policy', 'terms-of-service', 'data-protection', 'cookies', 'accessibility'];
    const operations: any[] = [];
    
    console.log('Starting legal content migration...');
    
    for (const page of pages) {
      console.log(`\nMigrating ${page}...`);
      
      for (const lang of SUPPORTED_LANGUAGES) {
        const key = `legal_page_${page}_${lang}`;
        const content = LEGAL_HTML[page]; // Use English content for all languages initially
        
        operations.push({
          updateOne: {
            filter: { key },
            update: {
              $set: {
                key,
                value: content,
                description: `Legal content for ${page} in ${lang}`,
                type: 'string',
                isPublic: false,
                updatedAt: new Date(),
                createdAt: new Date()
              }
            },
            upsert: true
          }
        });
        
        console.log(`  ✓ ${lang} - ${LEGAL_PAGE_TITLES[page]}`);
      }
    }
    
    if (operations.length > 0) {
      console.log(`\nExecuting ${operations.length} database operations...`);
      const result = await collection.bulkWrite(operations, { ordered: false });
      
      console.log(`✅ Migration completed successfully!`);
      console.log(`   - Matched: ${result.matchedCount} documents`);
      console.log(`   - Modified: ${result.modifiedCount} documents`);
      console.log(`   - Upserted: ${result.upsertedCount} documents`);
      console.log(`   - Total pages: ${pages.length}`);
      console.log(`   - Total languages: ${SUPPORTED_LANGUAGES.length}`);
      console.log(`   - Total records: ${pages.length * SUPPORTED_LANGUAGES.length}`);
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await client.close();
    console.log('Disconnected from MongoDB');
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateLegalContent()
    .then(() => {
      console.log('\n🎉 Legal content migration completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Migration failed:', error);
      process.exit(1);
    });
}

export { migrateLegalContent };

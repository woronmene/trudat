import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// Language mapping from admin app codes to web app language names
const LANGUAGE_MAP: Record<string, string> = {
  'en': 'English',
  'es': 'Spanish', 
  'fr': 'French',
  'de': 'German',
  'zh': 'Chinese',
  'it': 'Italian',
  'pt': 'Portuguese',
  'ru': 'Russian',
  'ja': 'Japanese',
  'ko': 'Korean',
  'ar': 'Arabic',
  'hi': 'Hindi',
  'pidgin': 'Pidgin',
  'sw': 'Swahili',
  'he': 'Hebrew'
};

// Function to get translated content from hardcoded translations
function getTranslatedContent(page: string, lang: string): string {
  // For now, return the English content as a starting point
  // You can manually add the translated content for each language
  const content = LEGAL_CONTENT[page as keyof typeof LEGAL_CONTENT];
  if (!content) {
    throw new Error(`Invalid page: ${page}`);
  }
  
  // Return English content for all languages as starting point
  // You can edit this to add actual translations for each language
  return content.content;
}

// Function to extract the main content from HTML page
function extractContentFromHTML(html: string): string {
  try {
    // Extract content between the main content div
    const contentMatch = html.match(/<div class="prose[^"]*"[^>]*>([\s\S]*?)<\/div>/);
    if (contentMatch) {
      return contentMatch[1].trim();
    }
    
    // Fallback: extract content between body tags
    const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/);
    if (bodyMatch) {
      return bodyMatch[1].trim();
    }
    
    return html;
  } catch (error) {
    console.warn('Failed to extract content from HTML:', error);
    return html;
  }
}

const LEGAL_CONTENT = {
  'terms-of-service': {
    title: 'Terms of Service',
    content: `
      <div class="space-y-8">
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Agreement to Terms</h2>
          <p class="text-gray-300 leading-relaxed">
            By accessing or using TruDat, you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
          </p>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Use License</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            Permission is granted to temporarily use TruDat for personal, non-commercial purposes. This is the grant of a license, not a transfer of title, and under this license you may not:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">Modify or copy the materials</li>
            <li class="leading-relaxed">Use the materials for any commercial purpose</li>
            <li class="leading-relaxed">Attempt to decompile or reverse engineer any software contained on TruDat</li>
            <li class="leading-relaxed">Remove any copyright or other proprietary notations from the materials</li>
            <li class="leading-relaxed">Transfer the materials to another person or "mirror" the materials on any other server</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">User Responsibilities</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            As a user of TruDat, you agree to:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">Provide accurate and complete information</li>
            <li class="leading-relaxed">Maintain the security of your account</li>
            <li class="leading-relaxed">Not use the service for any illegal purposes</li>
            <li class="leading-relaxed">Not interfere with the proper functioning of the service</li>
            <li class="leading-relaxed">Not attempt to gain unauthorized access to any part of the service</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Content Guidelines</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            You are responsible for all content you post on TruDat. Content must not:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">Violate any laws or regulations</li>
            <li class="leading-relaxed">Infringe on intellectual property rights</li>
            <li class="leading-relaxed">Contain hate speech or discriminatory content</li>
            <li class="leading-relaxed">Include personal information of others</li>
            <li class="leading-relaxed">Be spam or commercial solicitation</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Termination</h2>
          <p class="text-gray-300 leading-relaxed">
            We may terminate or suspend your access to TruDat immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
          </p>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Changes to Terms</h2>
          <p class="text-gray-300 leading-relaxed">
            We reserve the right to modify these terms at any time. We will notify users of any material changes by posting the new Terms of Service on this page.
          </p>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Mobile Voting Requirements</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            Voting is exclusively available through the TruDat mobile application. The following requirements must be met to participate in polls:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">Voting is only available through the official TruDat mobile application</li>
            <li class="leading-relaxed">Location services must be enabled on your mobile device</li>
            <li class="leading-relaxed">Location services are required for geographic analytics</li>
            <li class="leading-relaxed">Web browser access is limited to viewing poll results only</li>
            <li class="leading-relaxed">Votes submitted without location data will be rejected</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            If you have any questions about these Terms of Service, please contact us at:
          </p>
          <div class="bg-[#3A3A3A] rounded-md p-4 inline-block">
            <p class="text-blue-400 font-semibold">
              Email: legal@trudat.com
            </p>
          </div>
        </section>
      </div>
    `
  },
  'privacy': {
    title: 'Privacy Policy',
    content: `
      <div class="space-y-8">
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Introduction</h2>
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
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Your Rights</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            You have the right to:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">Access your personal data</li>
            <li class="leading-relaxed">Correct inaccurate data</li>
            <li class="leading-relaxed">Request deletion of your data</li>
            <li class="leading-relaxed">Object to processing of your data</li>
            <li class="leading-relaxed">Data portability</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            If you have any questions about this Privacy Policy, please contact us at:
          </p>
          <div class="bg-[#3A3A3A] rounded-md p-4 inline-block">
            <p class="text-blue-400 font-semibold">
              Email: privacy@trudat.com
            </p>
          </div>
        </section>
      </div>
    `
  },
  'data-protection': {
    title: 'Data Protection',
    content: `
      <div class="space-y-8">
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">GDPR Compliance</h2>
          <p class="text-gray-300 leading-relaxed">
            TruDat is committed to protecting your personal data in accordance with the General Data Protection Regulation (GDPR) and other applicable data protection laws.
          </p>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Data Processing</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            We process your personal data for the following purposes:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">To provide and maintain our services</li>
            <li class="leading-relaxed">To process your requests and transactions</li>
            <li class="leading-relaxed">To communicate with you about our services</li>
            <li class="leading-relaxed">To comply with legal obligations</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Your Rights Under GDPR</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            Under GDPR, you have the following rights:
          </p>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li class="leading-relaxed">Right of access to your personal data</li>
            <li class="leading-relaxed">Right to rectification of inaccurate data</li>
            <li class="leading-relaxed">Right to erasure ("right to be forgotten")</li>
            <li class="leading-relaxed">Right to restrict processing</li>
            <li class="leading-relaxed">Right to data portability</li>
            <li class="leading-relaxed">Right to object to processing</li>
          </ul>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Data Security</h2>
          <p class="text-gray-300 leading-relaxed">
            We implement appropriate technical and organizational measures to protect your personal data against unauthorized access, alteration, disclosure, or destruction.
          </p>
        </section>

        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Contact Us</h2>
          <p class="text-gray-300 mb-4 leading-relaxed">
            For any data protection inquiries, please contact us at:
          </p>
          <div class="bg-[#3A3A3A] rounded-md p-4 inline-block">
            <p class="text-blue-400 font-semibold">
              Email: privacy@trudat.com
            </p>
          </div>
        </section>
      </div>
    `
  }
};

export async function POST(req: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'LegalAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'LEGAL_IMPORT', outcome: 'FORBIDDEN', req });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { page, lang } = body;
    
    if (!page || !lang) {
      return NextResponse.json({ error: 'Page and language required' }, { status: 400 });
    }

    const content = LEGAL_CONTENT[page as keyof typeof LEGAL_CONTENT];
    if (!content) {
      return NextResponse.json({ error: 'Invalid page' }, { status: 400 });
    }

    // Fetch the actual translated content from web-app URLs
    // const translatedContent = await fetchContentFromWebApp(page, lang);
    const translatedContent = content.content; // Use the content from the mapping for now

    await writeAudit({ adminId: admin.id, action: 'LEGAL_IMPORT', outcome: 'SUCCESS', req, metadata: { page, lang } });
    return NextResponse.json({ 
      content: translatedContent,
      title: content.title,
      language: lang
    });

  } catch (error) {
    console.error('Legal import error:', error);
    await writeAudit({ adminId: admin.id, action: 'LEGAL_IMPORT', outcome: 'ERROR', req, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Import failed' }, { status: 500 });
  }
}

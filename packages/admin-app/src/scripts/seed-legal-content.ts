import prisma from '@/lib/prisma';

type LegalPage = 'terms-of-service' | 'privacy-policy' | 'data-protection';

const LANGS = [
  'en','es','fr','de','zh','it','pt','ru','ja','ko','ar','hi','pidgin','sw'
] as const;

const LEGAL_HTML: Record<LegalPage, string> = {
  'terms-of-service': `
      <div class="space-y-8">
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Agreement to Terms</h2>
          <p class="text-gray-300 leading-relaxed">
            By accessing or using TruDat, you agree to be bound by these Terms of Service and all applicable laws and regulations.
          </p>
        </section>
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Mobile Voting Requirements</h2>
          <ul class="list-disc list-inside text-gray-300 space-y-2 ml-4">
            <li>Voting is only available through the official TruDat mobile application</li>
            <li>Location services must be enabled on your mobile device</li>
            <li>Votes submitted without location data will be rejected</li>
          </ul>
        </section>
      </div>
  `,
  'privacy-policy': `
      <div class="space-y-8">
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Introduction</h2>
          <p class="text-gray-300 leading-relaxed">
            At TruDat, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our platform.
          </p>
        </section>
      </div>
  `,
  'data-protection': `
      <div class="space-y-8">
        <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
          <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">GDPR Compliance</h2>
          <p class="text-gray-300 leading-relaxed">
            TruDat is committed to protecting your personal data in accordance with the General Data Protection Regulation (GDPR) and other applicable laws.
          </p>
        </section>
      </div>
  `,
};

async function main() {
  const pages: LegalPage[] = ['terms-of-service','privacy-policy','data-protection'];

  let upserts = 0;
  for (const page of pages) {
    for (const lang of LANGS) {
      const key = `legal_page_${page}_${lang}`;
      const value = LEGAL_HTML[page]; // seed baseline English HTML for every language
      await prisma.systemConfig.upsert({
        where: { key },
        update: { value, description: `Legal content for ${page} in ${lang}`, type: 'string', isPublic: false },
        create: { key, value, description: `Legal content for ${page} in ${lang}`, type: 'string', isPublic: false },
      });
      upserts += 1;
      // small yield to DB event loop
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 10));
    }
  }

  // eslint-disable-next-line no-console
  console.log(`Seeded ${upserts} systemConfig records for legal pages.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });



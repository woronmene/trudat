import { MongoClient } from 'mongodb';
import 'dotenv/config';

type LegalPage = 'terms-of-service' | 'privacy-policy' | 'data-protection';

const LANGS = ['en','es','fr','de','zh','it','pt','ru','ja','ko','ar','hi','pidgin','sw'];

const LEGAL_HTML: Record<LegalPage, string> = {
  'terms-of-service': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Agreement to Terms</h2>
        <p class="text-gray-300 leading-relaxed">By accessing or using TruDat, you agree to be bound by these Terms of Service.</p>
      </section>
    </div>
  `,
  'privacy-policy': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Introduction</h2>
        <p class="text-gray-300 leading-relaxed">At TruDat, we take your privacy seriously.</p>
      </section>
    </div>
  `,
  'data-protection': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">GDPR Compliance</h2>
        <p class="text-gray-300 leading-relaxed">TruDat is committed to GDPR compliance.</p>
      </section>
    </div>
  `,
};

async function main() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error('DATABASE_URL not set');
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();
  const collection = db.collection('systemConfig');

  const pages: LegalPage[] = ['terms-of-service','privacy-policy','data-protection'];
  const ops: any[] = [];
  for (const page of pages) {
    for (const lang of LANGS) {
      const key = `legal_page_${page}_${lang}`;
      const value = LEGAL_HTML[page];
      ops.push({
        updateOne: {
          filter: { key },
          update: {
            $set: {
              key,
              value,
              description: `Legal content for ${page} in ${lang}`,
              type: 'string',
              isPublic: false,
            },
          },
          upsert: true,
        },
      });
    }
  }

  if (ops.length) {
    const res = await collection.bulkWrite(ops, { ordered: false });
    // eslint-disable-next-line no-console
    console.log(`Bulk upserted: matched ${res.matchedCount}, upserted ${res.upsertedCount}`);
  }

  await client.close();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});



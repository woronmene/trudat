import { MongoClient } from 'mongodb';
import 'dotenv/config';

const LANGS = ['en','es','fr','de','zh','it','pt','ru','ja','ko','ar','hi','pidgin','sw'];

const TOS_KEY = (lang: string) => `legal_page_terms-of-service_${lang}`;
const PRIV_KEY = (lang: string) => `legal_page_privacy-policy_${lang}`;
const DP_KEY = (lang: string) => `legal_page_data-protection_${lang}`;
const SUB_KEY = (lang: string) => `subscription_benefits_${lang}`;
const ABOUT_KEY = (lang: string) => `about_us_${lang}`;

const HTML_TOS = `<div class="space-y-8"><section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg"><h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Agreement to Terms</h2><p class="text-gray-300 leading-relaxed">By accessing or using TruDat, you agree to be bound by these Terms of Service.</p></section></div>`;
const HTML_PRIV = `<div class="space-y-8"><section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg"><h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">Introduction</h2><p class="text-gray-300 leading-relaxed">At TruDat, we take your privacy seriously.</p></section></div>`;
const HTML_DP = `<div class="space-y-8"><section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg"><h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">GDPR Compliance</h2><p class="text-gray-300 leading-relaxed">TruDat is committed to GDPR compliance.</p></section></div>`;
const HTML_SUB = `<div class="space-y-4"><h2 class="text-2xl font-bold text-white">Subscription Benefits</h2><ul class="list-disc list-inside text-gray-300 space-y-2 ml-4"><li>Ad-free experience</li><li>Early access to features</li><li>Advanced analytics</li></ul></div>`;
const HTML_ABOUT = `<div class="space-y-4"><h2 class="text-2xl font-bold text-white">About Us</h2><p class="text-gray-300">TruDat empowers communities with verified, geo-located voting and insights.</p></div>`;

async function main() {
  const uri = process.env.DATABASE_URL;
  if (!uri) throw new Error('DATABASE_URL not set');
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db();
  const collection = db.collection('systemConfig');

  const ops: any[] = [];
  for (const lang of LANGS) {
    ops.push({ updateOne: { filter: { key: TOS_KEY(lang) }, update: { $set: { key: TOS_KEY(lang), value: HTML_TOS, description: `Legal content for terms-of-service in ${lang}`, type: 'string', isPublic: false } }, upsert: true } });
    ops.push({ updateOne: { filter: { key: PRIV_KEY(lang) }, update: { $set: { key: PRIV_KEY(lang), value: HTML_PRIV, description: `Legal content for privacy-policy in ${lang}`, type: 'string', isPublic: false } }, upsert: true } });
    ops.push({ updateOne: { filter: { key: DP_KEY(lang) }, update: { $set: { key: DP_KEY(lang), value: HTML_DP, description: `Legal content for data-protection in ${lang}`, type: 'string', isPublic: false } }, upsert: true } });
    ops.push({ updateOne: { filter: { key: SUB_KEY(lang) }, update: { $set: { key: SUB_KEY(lang), value: HTML_SUB, description: `Subscription benefits in ${lang}`, type: 'string', isPublic: false } }, upsert: true } });
    ops.push({ updateOne: { filter: { key: ABOUT_KEY(lang) }, update: { $set: { key: ABOUT_KEY(lang), value: HTML_ABOUT, description: `About Us in ${lang}`, type: 'string', isPublic: false } }, upsert: true } });
  }

  const res = await collection.bulkWrite(ops, { ordered: false });
  // eslint-disable-next-line no-console
  console.log(`Upserted: matched ${res.matchedCount}, modified ${res.modifiedCount}, upserted ${res.upsertedCount}`);

  await client.close();
}

main().catch((e) => { console.error(e); process.exit(1); });



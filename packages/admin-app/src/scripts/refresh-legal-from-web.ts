import 'dotenv/config';
import fetch from 'node-fetch';
import { upsertConfigValue } from '@/lib/mongo';

type LegalPage = 'terms-of-service' | 'privacy-policy' | 'data-protection';

const PORT = process.env.WEB_APP_PORT || '3001';
const BASE = process.env.WEB_APP_URL || `http://localhost:${PORT}`;
const LANGS = ['en','es','fr','de','zh','it','pt','ru','ja','ko','ar','hi','pidgin','sw'];
const PAGES: LegalPage[] = ['terms-of-service','privacy-policy','data-protection'];

function extractContent(html: string): string {
  // Try to capture the main content inside a prose container
  const m = html.match(/<div class="prose[^"]*"[\s\S]*?>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/);
  if (m && m[1]) return m[1].trim();
  // Fallback: everything inside <main> ... </main>
  const m2 = html.match(/<main[\s\S]*?>([\s\S]*?)<\/main>/);
  if (m2 && m2[1]) return m2[1].trim();
  // Last resort: return entire body
  const m3 = html.match(/<body[\s\S]*?>([\s\S]*?)<\/body>/);
  return (m3 && m3[1]) ? m3[1].trim() : html;
}

async function fetchPage(page: LegalPage, lang: string): Promise<string> {
  const url = lang === 'en' ? `${BASE}/legal/${page}` : `${BASE}/legal/${page}/${lang}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed ${res.status} for ${url}`);
  const html = await res.text();
  return extractContent(html);
}

async function run() {
  let updated = 0; let errors = 0;
  for (const page of PAGES) {
    for (const lang of LANGS) {
      try {
        const content = await fetchPage(page, lang);
        const key = `legal_page_${page}_${lang}`;
        await upsertConfigValue(key, content, `Legal content for ${page} in ${lang}`);
        updated += 1;
      } catch (e) {
        // eslint-disable-next-line no-console
        console.error(`Failed for ${page}/${lang}:`, e);
        errors += 1;
      }
    }
  }
  // eslint-disable-next-line no-console
  console.log(`Refresh complete. Updated ${updated}, errors ${errors}.`);
}

run().catch((e) => { console.error(e); process.exit(1); });



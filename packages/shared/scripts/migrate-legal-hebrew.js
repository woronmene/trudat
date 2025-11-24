#!/usr/bin/env node

// One-off migration: seed ONLY Hebrew ('he') legal pages
// Pages: privacy-policy, terms-of-service, data-protection, cookies, accessibility

const { MongoClient } = require('mongodb');

const LEGAL_HTML = {
  'privacy-policy': `
    <div class="space-y-8" dir="rtl">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">מדיניות פרטיות</h1>
        <p class="text-gray-300 leading-relaxed">
          ב‑TruDat אנו מתייחסים ברצינות לפרטיותך. מדיניות פרטיות זו מסבירה כיצד אנו אוספים, משתמשים, מאחסנים ומגנים על המידע שלך בעת שימושך בפלטפורמה.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">אילו נתונים אנו אוספים</h2>
        <ul class="list-disc list-inside text-gray-300 space-y-2 mr-4">
          <li>נתונים שאתה מספק ישירות (חשבון, פרופיל, תוכן)</li>
          <li>נתוני שימוש ומכשיר לשיפור האבטחה והביצועים</li>
          <li>נתוני מיקום להצבעות (בנייד בלבד ובהסכמתך)</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">כיצד אנו משתמשים במידע</h2>
        <ul class="list-disc list-inside text-gray-300 space-y-2 mr-4">
          <li>לתפעול ושיפור השירותים</li>
          <li>לאכיפת כללים ומניעת הונאה ושימוש לרעה</li>
          <li>לתקשור עדכונים ותמיכה</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">אבטחה ושמירה</h2>
        <p class="text-gray-300 leading-relaxed">אנחנו מיישמים אמצעי אבטחה מתאימים ושומרים נתונים רק כפי שנדרש על פי דין ומדיניות.</p>
      </section>
    </div>
  `,
  'terms-of-service': `
    <div class="space-y-8" dir="rtl">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">תנאי שימוש</h1>
        <p class="text-gray-300 leading-relaxed">
          ברוך הבא ל‑TruDat. תנאים אלו מסדירים את השימוש שלך בפלטפורמה. בשימושך בשירות אתה מאשר שקראת והסכמת לתנאים אלו.
        </p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">כללי פלטפורמה</h2>
        <ul class="list-disc list-inside text-gray-300 space-y-2 mr-4">
          <li>אין לפרסם תוכן פוגעני, בלתי חוקי או מטעה</li>
          <li>הצבעה מתבצעת באפליקציה לנייד בלבד ומחייבת GPS</li>
          <li>שמירה על פרטיות משתמשים ואי‑פגיעה בהם</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">הגבלת אחריות</h2>
        <p class="text-gray-300 leading-relaxed">השירות ניתן כפי שהוא (AS‑IS). במידה המירבית המותרת בדין, TruDat לא תישא באחריות עקיפה לנזקים.</p>
      </section>
    </div>
  `,
  'data-protection': `
    <div class="space-y-8" dir="rtl">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">הגנת נתונים</h1>
        <p class="text-gray-300 leading-relaxed">TruDat מחויבת להגנה על הנתונים האישיים שלך בהתאם לדין החל (לרבות עקרונות דמויי‑GDPR במידת הרלוונטיות).</p>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">הזכויות שלך</h2>
        <ul class="list-disc list-inside text-gray-300 space-y-2 mr-4">
          <li>זכות גישה ותיקון</li>
          <li>זכות מחיקה במקרים המתאימים</li>
          <li>זכות להתנגד לעיבוד מסוים</li>
        </ul>
      </section>

      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h2 class="text-2xl font-bold text-white mb-4 border-b border-gray-600 pb-2">אמצעי אבטחה</h2>
        <p class="text-gray-300 leading-relaxed">אנו מפעילים בקרות טכניות וארגוניות כדי להגן על הנתונים מפני גישה בלתי מורשית, שינוי או אובדן.</p>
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
    </div>
  `,
  'accessibility': `
    <div class="space-y-8">
      <section class="bg-[#2A2A2A] rounded-lg p-6 shadow-lg">
        <h1 class="text-3xl font-bold text-white mb-6 border-b border-gray-600 pb-2">Accessibility Statement</h1>
        <p class="text-gray-300 leading-relaxed">
          TruDat is committed to ensuring digital accessibility for people of all abilities.
        </p>
      </section>
    </div>
  `,
};

async function main() {
  const uri = process.env.DATABASE_URL;
  if (!uri) {
    console.error('DATABASE_URL is required');
    process.exit(1);
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db();
    const collection = db.collection('systemConfig');

    const pages = ['privacy-policy', 'terms-of-service', 'data-protection', 'cookies', 'accessibility'];
    const lang = 'he';
    const ops = pages.map((page) => ({
      updateOne: {
        filter: { key: `legal_page_${page}_${lang}` },
        update: {
          $set: {
            key: `legal_page_${page}_${lang}`,
            value: LEGAL_HTML[page],
            description: `Legal content for ${page} in ${lang}`,
            type: 'string',
            isPublic: false,
            updatedAt: new Date(),
            createdAt: new Date(),
          },
        },
        upsert: true,
      },
    }));

    const result = await collection.bulkWrite(ops, { ordered: false });
    console.log('Seeded Hebrew legal pages. Upserted:', result.upsertedCount, 'Modified:', result.modifiedCount);
  } catch (e) {
    console.error('Failed to seed Hebrew legal pages:', e);
    process.exit(1);
  } finally {
    await client.close();
  }
}

if (require.main === module) {
  main();
}

module.exports = { main };



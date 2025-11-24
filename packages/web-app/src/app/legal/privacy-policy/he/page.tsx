'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyHE() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            מדיניות פרטיות
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                מידע שאנו אוספים
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו אוספים מידע שאתה מספק לנו ישירות, כמו כאשר אתה יוצר חשבון, משתתף בסקרים או מתקשר איתנו. זה עשוי לכלול:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">מידע אישי (שם, כתובת אימייל, מספר טלפון)</li>
                <li className="leading-relaxed">מידע על החשבון (שם משתמש, סיסמה)</li>
                <li className="leading-relaxed">תוכן שאתה יוצר (סקרים, תגובות, הערות)</li>
                <li className="leading-relaxed">מידע מיקום (כאשר משתמשים בתכונות מבוססות מיקום)</li>
              </ul>
            </section>

            {/* Data Usage Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                איך אנו משתמשים במידע שלך
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו משתמשים במידע שאנו אוספים כדי:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">לספק, לתחזק ולשפר את השירותים שלנו</li>
                <li className="leading-relaxed">לעבד עסקאות ולשלוח מידע קשור</li>
                <li className="leading-relaxed">לשלוח הודעות טכניות, עדכונים והודעות מנהליות</li>
                <li className="leading-relaxed">להגיב לתגובות ולשאלות שלך</li>
                <li className="leading-relaxed">להתאים אישית את החוויה שלך ולספק תוכן רלוונטי</li>
                <li className="leading-relaxed">לזהות, לחקור ולמנוע פעילויות הונאה</li>
              </ul>
            </section>

            {/* Data Sharing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                שיתוף מידע
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו לא מוכרים, משכירים או חולקים את המידע האישי שלך עם צדדים שלישיים, למעט:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">עם הסכמתך המפורשת</li>
                <li className="leading-relaxed">כדי לעמוד בחובות משפטיות</li>
                <li className="leading-relaxed">כדי להגן על הזכויות והביטחון שלנו</li>
                <li className="leading-relaxed">עם ספקי שירותים שעוזרים לנו להפעיל את הפלטפורמה שלנו</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                אבטחת מידע
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו מיישמים אמצעי אבטחה טכניים וארגוניים מתאימים כדי להגן על המידע האישי שלך מפני גישה לא מורשית, שינוי, חשיפה או הרס.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                הזכויות שלך
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                יש לך את הזכות ל:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">לגשת למידע האישי שלך</li>
                <li className="leading-relaxed">לתקן מידע לא מדויק</li>
                <li className="leading-relaxed">לבקש מחיקה של המידע שלך</li>
                <li className="leading-relaxed">להתנגד לעיבוד המידע שלך</li>
                <li className="leading-relaxed">ניידות נתונים</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                עוגיות וטכנולוגיות דומות
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו משתמשים בעוגיות ובטכנולוגיות דומות כדי לשפר את החוויה שלך, לנתח את השימוש באתר ולהתאים אישית תוכן. אתה יכול לשלוט בשימוש בעוגיות דרך הגדרות הדפדפן שלך.
              </p>
            </section>

            {/* Policy Changes Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                שינויים במדיניות זו
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו עשויים לעדכן את מדיניות הפרטיות הזו מעת לעת. אנו נודיע לך על שינויים משמעותיים על ידי שליחת הודעה לכתובת האימייל הקשורה לחשבון שלך או על ידי פרסום הודעה באתר שלנו.
              </p>
            </section>

            {/* Contact Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                יצירת קשר
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אם יש לך שאלות על מדיניות הפרטיות הזו או על פרקטיקות הפרטיות שלנו, צור איתנו קשר ב:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  אימייל: privacy@trudat.ai
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceHE() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            תנאי שירות
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                הסכם שירות
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                על ידי שימוש בפלטפורמת TruDat, אתה מסכים לתנאי השירות הללו. אם אינך מסכים לתנאים אלה, אנא אל תשתמש בשירותים שלנו.
              </p>
            </section>

            {/* Service Description Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                תיאור השירות
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat היא פלטפורמה המאפשרת למשתמשים ליצור, לנהל ולהשתתף בסקרים ושאלונים. השירותים שלנו כוללים:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">יצירת סקרים ושאלונים</li>
                <li className="leading-relaxed">השתתפות בסקרים</li>
                <li className="leading-relaxed">ניתוח תוצאות</li>
                <li className="leading-relaxed">שיתוף תוצאות</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                אחריות המשתמש
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                כמשתמש בפלטפורמה שלנו, אתה מתחייב:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">לספק מידע מדויק ועדכני</li>
                <li className="leading-relaxed">לא להשתמש בשירותים למטרות בלתי חוקיות</li>
                <li className="leading-relaxed">לא להפר זכויות קניין רוחני</li>
                <li className="leading-relaxed">לא להעלות תוכן פוגעני או לא הולם</li>
                <li className="leading-relaxed">לשמור על סודיות החשבון שלך</li>
              </ul>
            </section>

            {/* Prohibited Uses Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                שימושים אסורים
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אסור להשתמש בפלטפורמה שלנו ל:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">פעילויות בלתי חוקיות או מזיקות</li>
                <li className="leading-relaxed">הפצת תוכן פוגעני או לא הולם</li>
                <li className="leading-relaxed">הפרת זכויות של אחרים</li>
                <li className="leading-relaxed">פעילויות הונאה או הטעיה</li>
                <li className="leading-relaxed">הפרעה לפעילות הפלטפורמה</li>
              </ul>
            </section>

            {/* Intellectual Property Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                קניין רוחני
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                כל הזכויות בקניין הרוחני של הפלטפורמה שייכות ל-TruDat. אתה שומר על הזכויות בתוכן שאתה יוצר, אך מעניק לנו רישיון להשתמש בו כדי לספק את השירותים.
              </p>
            </section>

            {/* Privacy Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                פרטיות
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                השימוש במידע האישי שלך מוסדר על ידי מדיניות הפרטיות שלנו. על ידי שימוש בשירותים, אתה מסכים לאיסוף ולשימוש במידע כמתואר במדיניות הפרטיות.
              </p>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                סיום השירות
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו רשאים להפסיק או להשעות את החשבון שלך בכל עת אם אתה מפר את תנאי השירות הללו. אתה רשאי להפסיק את השימוש בשירותים בכל עת.
              </p>
            </section>

            {/* Limitation of Liability Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                הגבלת אחריות
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat לא תהיה אחראית לנזקים עקיפים, מקריים או תוצאיים הנובעים משימוש בשירותים שלנו. האחריות שלנו מוגבלת לסכום ששילמת עבור השירותים.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                שינויים בתנאים
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו רשאים לעדכן את תנאי השירות הללו מעת לעת. שינויים משמעותיים יפורסמו באתר שלנו, והמשך השימוש בשירותים מהווה הסכמה לתנאים המעודכנים.
              </p>
            </section>

            {/* Contact Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                יצירת קשר
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אם יש לך שאלות על תנאי השירות הללו, צור איתנו קשר ב:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  אימייל: legal@trudat.ai
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

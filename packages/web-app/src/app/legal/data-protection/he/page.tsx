'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionHE() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            הגנת מידע
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                המחויבות שלנו להגנת מידע
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו מחויבים להגן על המידע שלך בהתאם לחוקי הגנת המידע החלים. אנו מיישמים אמצעים טכניים וארגוניים מתאימים כדי להבטיח את אבטחת המידע שלך.
              </p>
            </section>

            {/* Legal Basis Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                בסיס משפטי לעיבוד
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו מעבדים את המידע האישי שלך על בסיס הקרקע המשפטית הבאה:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed"><strong>הסכמה:</strong> כאשר אתה מסכים במפורש לפעילויות העיבוד שלנו</li>
                <li className="leading-relaxed"><strong>חוזה:</strong> כדי למלא את התחייבויותינו תחת הסכם השירות שלנו</li>
                <li className="leading-relaxed"><strong>אינטרס לגיטימי:</strong> כדי לשפר את השירותים שלנו ולמנוע הונאה</li>
                <li className="leading-relaxed"><strong>חובה משפטית:</strong> כדי לעמוד בחוקים ובתקנות החלים</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                אמצעי אבטחת מידע
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו מיישמים אמצעי אבטחה מקיפים כדי להגן על המידע שלך:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">הצפנה מקצה לקצה להעברת מידע</li>
                <li className="leading-relaxed">אחסון מידע מאובטח עם הצפנה ברמת תעשייה</li>
                <li className="leading-relaxed">ביקורות אבטחה סדירות והערכות פגיעות</li>
                <li className="leading-relaxed">בקרות גישה ומנגנוני אימות</li>
                <li className="leading-relaxed">הדרכת עובדים על פרקטיקות הגנת מידע</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                זכויותיך להגנת מידע
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                תחת חוקי הגנת המידע החלים, יש לך את הזכויות הבאות:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed"><strong>זכות גישה:</strong> לבקש מידע על איזה מידע אנו מחזיקים עליך</li>
                <li className="leading-relaxed"><strong>זכות תיקון:</strong> לבקש תיקון של מידע לא מדויק</li>
                <li className="leading-relaxed"><strong>זכות מחיקה:</strong> לבקש מחיקה של המידע האישי שלך</li>
                <li className="leading-relaxed"><strong>זכות הגבלת עיבוד:</strong> להגביל איך אנו משתמשים במידע שלך</li>
                <li className="leading-relaxed"><strong>זכות ניידות נתונים:</strong> לקבל את המידע שלך בפורמט מובנה</li>
                <li className="leading-relaxed"><strong>זכות התנגדות:</strong> להתנגד לסוגים מסוימים של עיבוד</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                שמירת מידע
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו שומרים את המידע האישי שלך רק למשך הזמן הנדרש כדי:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">לספק את השירותים שלנו לך</li>
                <li className="leading-relaxed">לעמוד בחובות משפטיות</li>
                <li className="leading-relaxed">לפתור סכסוכים ולאכוף הסכמים</li>
                <li className="leading-relaxed">לשמור על אבטחה ולמנוע הונאה</li>
              </ul>
              <p className="mt-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                כאשר המידע כבר לא נדרש, אנו מוחקים אותו או מעלימים אותו בצורה מאובטחת.
              </p>
            </section>

            {/* International Transfers Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                העברות מידע בינלאומיות
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                המידע שלך עשוי להיות מועבר ומעובד במדינות אחרות משלך. אנו מבטיחים שהעברות כאלה עומדות בחוקי הגנת המידע החלים באמצעות:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">החלטות התאמה של הרשויות הרלוונטיות</li>
                <li className="leading-relaxed">סעיפים חוזיים סטנדרטיים</li>
                <li className="leading-relaxed">כללים ארגוניים מחייבים</li>
                <li className="leading-relaxed">אמצעי הגנה מתאימים אחרים</li>
              </ul>
            </section>

            {/* Third-Party Processors Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                מעבדי מידע צד שלישי
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו עשויים להשתמש בספקי שירותים צד שלישי כדי לעזור לנו להפעיל את הפלטפורמה שלנו. ספקים אלה נבחרים בקפידה וקשורים בהסכמי הגנת מידע הדורשים מהם להגן על המידע שלך באותם סטנדרטים שאנו עושים.
              </p>
            </section>

            {/* Data Breach Notification Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                התראה על הפרת מידע
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                במקרה הלא סביר של הפרת מידע המשפיעה על המידע האישי שלך, אנו נודיע לך ולרשויות הרלוונטיות בהתאם לחוקים החלים. צוות התגובה שלנו מאומן לטפל במצבים כאלה במהירות וביעילות.
              </p>
            </section>

            {/* Contact DPO Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                יצירת קשר עם קצין הגנת המידע שלנו
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                אם יש לך שאלות על פרקטיקות הגנת המידע שלנו או רוצה לממש את זכויותיך, צור קשר עם קצין הגנת המידע שלנו:
              </p>
              <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                <p style={{ color: colors.text.secondary }}>
                  <strong>אימייל:</strong> dpo@trudat.ai<br />
                  <strong>כתובת:</strong> TruDat Inc., [כתובת החברה]<br />
                  <strong>טלפון:</strong> [מספר טלפון]
                </p>
              </div>
            </section>

            {/* Policy Updates Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                עדכונים למדיניות זו
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                אנו עשויים לעדכן את מדיניות הגנת המידע הזו מעת לעת כדי לשקף שינויים בפרקטיקות שלנו או בחוקים החלים. אנו נודיע לך על שינויים משמעותיים ונספק לך הזדמנות לסקור את המדיניות המעודכנת.
              </p>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

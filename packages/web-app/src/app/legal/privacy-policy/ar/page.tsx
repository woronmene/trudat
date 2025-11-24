'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function PrivacyPolicyAR() {
  const { colors } = useTheme();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Arabic when on this page
  useEffect(() => {
    if (language !== 'Arabic') {
      setLanguage('Arabic');
    }
  }, [language, setLanguage]);

  // Debug logging
  useEffect(() => {
  }, [language, isLoading, t]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Arabic') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">جاري تحميل الترجمة العربية...</p>
          <p className="text-gray-400 mt-2">Current language: {language}</p>
          <p className="text-gray-400">Loading: {isLoading ? 'Yes' : 'No'}</p>
        </div>
      </div>
    );
  }

  // Helper function to get translation with fallback
  const getTranslation = (key: string, fallback: string) => {
    const translation = t(key);
    return translation === key ? fallback : translation;
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            {getTranslation('legal.privacyPolicy.title', 'سياسة الخصوصية')}
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.introduction.title', 'مقدمة')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.introduction.content', 'في TruDat، نأخذ خصوصيتك على محمل الجد. توضح سياسة الخصوصية هذه كيفية جمع واستخدام وكشف وحماية معلوماتك عند استخدام منصتنا.')}
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.informationWeCollect.title', 'المعلومات التي نجمعها')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.informationWeCollect.content', 'نجمع المعلومات التي تقدمها لنا مباشرة، مثل عند إنشاء حساب أو المشاركة في الاستطلاعات أو التواصل معنا. قد يشمل ذلك:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">معلومات الاتصال (الاسم، عنوان البريد الإلكتروني، رقم الهاتف)</li>
                <li className="leading-relaxed">معلومات الحساب (اسم المستخدم، كلمة المرور)</li>
                <li className="leading-relaxed">المحتوى الذي تنشئه (الاستطلاعات، التعليقات، الردود)</li>
                <li className="leading-relaxed">معلومات الموقع (عند استخدام الميزات القائمة على الموقع)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.howWeUse.title', 'كيفية استخدام معلوماتك')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.howWeUse.content', 'نستخدم المعلومات التي نجمعها من أجل:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">تقديم وصيانة وتحسين خدماتنا</li>
                <li className="leading-relaxed">معالجة المعاملات وإرسال المعلومات ذات الصلة</li>
                <li className="leading-relaxed">إرسال الرسائل التقنية والتحديثات والرسائل الإدارية</li>
                <li className="leading-relaxed">الرد على تعليقاتك وأسئلتك</li>
                <li className="leading-relaxed">تخصيص تجربتك وتقديم محتوى ذي صلة</li>
                <li className="leading-relaxed">اكتشاف والتحقيق ومنع الأنشطة الاحتيالية</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.sharingInformation.title', 'مشاركة المعلومات')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.sharingInformation.content', 'نحن لا نبيع أو نؤجر أو نشارك معلوماتك الشخصية مع أطراف ثالثة، إلا:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">مع موافقتك الصريحة</li>
                <li className="leading-relaxed">للامتثال للالتزامات القانونية</li>
                <li className="leading-relaxed">لحماية حقوقنا وأمننا</li>
                <li className="leading-relaxed">مع مزودي الخدمة الذين يساعدوننا في تشغيل منصتنا</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.dataSecurity.title', 'أمان البيانات')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.dataSecurity.content', 'نحن نطبق تدابير أمنية تقنية وتنظيمية مناسبة لحماية معلوماتك الشخصية ضد الوصول غير المصرح به أو التغيير أو الكشف أو التدمير.')}
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.yourRights.title', 'حقوقك')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.yourRights.content', 'لديك الحق في:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">الوصول إلى معلوماتك الشخصية</li>
                <li className="leading-relaxed">تصحيح المعلومات غير الدقيقة</li>
                <li className="leading-relaxed">طلب حذف معلوماتك</li>
                <li className="leading-relaxed">الاعتراض على معالجة معلوماتك</li>
                <li className="leading-relaxed">قابلية نقل البيانات</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.cookies.title', 'ملفات تعريف الارتباط والتقنيات المماثلة')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.cookies.content', 'نحن نستخدم ملفات تعريف الارتباط والتقنيات المماثلة لتحسين تجربتك وتحليل استخدام الموقع وتخصيص المحتوى. يمكنك التحكم في استخدام ملفات تعريف الارتباط من خلال إعدادات المتصفح.')}
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.privacyPolicy.contactUs.title', 'اتصل بنا')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.privacyPolicy.contactUs.content', 'إذا كان لديك أي أسئلة حول سياسة الخصوصية هذه، يرجى الاتصال بنا على:')}
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  {getTranslation('legal.privacyPolicy.contactUs.email', 'البريد الإلكتروني: privacy@trudat.com')}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
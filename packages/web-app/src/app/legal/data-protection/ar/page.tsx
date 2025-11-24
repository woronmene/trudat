'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function DataProtectionAR() {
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
            {getTranslation('legal.dataProtection.title', 'حماية البيانات')}
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.introduction.title', 'مقدمة')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.introduction.content', 'في TruDat، نلتزم بحماية بياناتك الشخصية وضمان خصوصيتك. توضح سياسة حماية البيانات هذه كيفية جمعنا واستخدامنا وحمايتنا لمعلوماتك.')}
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.dataCollection.title', 'جمع البيانات')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.dataCollection.content', 'نجمع أنواعًا مختلفة من البيانات لتحسين خدماتنا:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">البيانات الشخصية (الاسم، البريد الإلكتروني، رقم الهاتف)</li>
                <li className="leading-relaxed">بيانات الموقع (عند استخدام ميزات قائمة على الموقع)</li>
                <li className="leading-relaxed">بيانات الاستخدام (كيفية استخدامك لمنصتنا)</li>
                <li className="leading-relaxed">بيانات الاستطلاع (الاستطلاعات التي تنشئها والمشاركة فيها)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.dataProcessing.title', 'معالجة البيانات')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.dataProcessing.content', 'نعالج بياناتك للأغراض التالية:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">تقديم خدماتنا الأساسية</li>
                <li className="leading-relaxed">تحسين تجربة المستخدم</li>
                <li className="leading-relaxed">إرسال الإشعارات والتحديثات</li>
                <li className="leading-relaxed">الامتثال للالتزامات القانونية</li>
                <li className="leading-relaxed">منع الاحتيال وإساءة الاستخدام</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.dataRetention.title', 'احتفاظ البيانات')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.dataRetention.content', 'نحتفظ ببياناتك طالما كانت ضرورية لتقديم خدماتنا أو الامتثال للالتزامات القانونية. يمكنك طلب حذف بياناتك في أي وقت.')}
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.dataSecurity.title', 'أمان البيانات')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.dataSecurity.content', 'نحن نطبق تدابير أمنية قوية لحماية بياناتك:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">التشفير من طرف إلى طرف لجميع البيانات</li>
                <li className="leading-relaxed">الامتثال لـ GDPR و CCPA</li>
                <li className="leading-relaxed">تدابير أمنية متعددة الطبقات</li>
                <li className="leading-relaxed">مراجعات أمنية منتظمة</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.yourRights.title', 'حقوقك')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.yourRights.content', 'لديك الحقوق التالية فيما يتعلق ببياناتك:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">الوصول إلى بياناتك الشخصية</li>
                <li className="leading-relaxed">تصحيح البيانات غير الدقيقة</li>
                <li className="leading-relaxed">طلب حذف بياناتك</li>
                <li className="leading-relaxed">الاعتراض على معالجة بياناتك</li>
                <li className="leading-relaxed">قابلية نقل البيانات</li>
                <li className="leading-relaxed">سحب الموافقة</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.dataProtection.contactUs.title', 'اتصل بنا')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.dataProtection.contactUs.content', 'إذا كان لديك أي أسئلة حول حماية البيانات، يرجى الاتصال بنا على:')}
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  {getTranslation('legal.dataProtection.contactUs.email', 'البريد الإلكتروني: data@trudat.com')}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function TermsOfServiceAR() {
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
            {getTranslation('legal.termsOfService.title', 'شروط الخدمة')}
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.agreement.title', 'الموافقة على الشروط')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.agreement.content', 'من خلال الوصول إلى TruDat أو استخدامه، فإنك توافق على الالتزام بشروط الخدمة هذه وجميع القوانين واللوائح المعمول بها. إذا كنت لا توافق على أي من هذه الشروط، فأنت ممنوع من استخدام أو الوصول إلى هذا الموقع.')}
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.useLicense.title', 'ترخيص الاستخدام')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.useLicense.content', 'يُمنح الإذن لاستخدام TruDat مؤقتًا للأغراض الشخصية غير التجارية. هذا منح ترخيص وليس نقل ملكية، وتحت هذا الترخيص لا يجوز لك:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">تعديل أو نسخ المواد</li>
                <li className="leading-relaxed">استخدام المواد لأي غرض تجاري</li>
                <li className="leading-relaxed">محاولة إلغاء تجميع أو الهندسة العكسية لأي برنامج موجود في TruDat</li>
                <li className="leading-relaxed">إزالة أي حقوق نشر أو رموز ملكية أخرى من المواد</li>
                <li className="leading-relaxed">نقل المواد إلى شخص آخر أو "عكس" المواد على أي خادم آخر</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.userResponsibilities.title', 'مسؤوليات المستخدم')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.userResponsibilities.content', 'بصفتك مستخدمًا لـ TruDat، فإنك توافق على:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">تقديم معلومات دقيقة وكاملة</li>
                <li className="leading-relaxed">الحفاظ على أمان حسابك</li>
                <li className="leading-relaxed">عدم استخدام الخدمة لأي أغراض غير قانونية</li>
                <li className="leading-relaxed">عدم التدخل في الأداء السليم للخدمة</li>
                <li className="leading-relaxed">عدم محاولة الوصول غير المصرح به إلى أي جزء من الخدمة</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.contentGuidelines.title', 'إرشادات المحتوى')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.contentGuidelines.content', 'أنت مسؤول عن جميع المحتوى الذي تنشره على TruDat. يجب ألا يحتوي المحتوى على:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">انتهاك أي قوانين أو لوائح</li>
                <li className="leading-relaxed">انتهاك حقوق الملكية الفكرية</li>
                <li className="leading-relaxed">خطاب الكراهية أو المحتوى التمييزي</li>
                <li className="leading-relaxed">معلومات شخصية للآخرين</li>
                <li className="leading-relaxed">رسائل غير مرغوب فيها أو دعاية تجارية</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.termination.title', 'إنهاء الخدمة')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.termination.content', 'قد ننهي أو نعلق وصولك إلى TruDat فورًا، دون إشعار مسبق أو مسؤولية، لأي سبب من الأسباب، بما في ذلك دون قيود إذا انتهكت الشروط.')}
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.changesToTerms.title', 'التغييرات في الشروط')}
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.changesToTerms.content', 'نحتفظ بالحق في تعديل هذه الشروط في أي وقت. سنخطر المستخدمين بأي تغييرات جوهرية من خلال نشر شروط الخدمة الجديدة على هذه الصفحة.')}
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.mobileVoting.title', 'متطلبات التصويت عبر الهاتف المحمول')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.mobileVoting.content', 'التصويت متاح حصريًا من خلال تطبيق TruDat للهاتف المحمول. يجب استيفاء المتطلبات التالية للمشاركة في الاستطلاعات:')}
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">التصويت متاح فقط من خلال تطبيق TruDat الرسمي للهاتف المحمول</li>
                <li className="leading-relaxed">يجب تفعيل خدمات الموقع على جهازك المحمول</li>
                <li className="leading-relaxed">خدمات الموقع مطلوبة للتحليلات الجغرافية</li>
                <li className="leading-relaxed">الوصول عبر متصفح الويب محدود لعرض نتائج الاستطلاع فقط</li>
                <li className="leading-relaxed">سيتم رفض الأصوات المقدمة بدون بيانات الموقع</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                {getTranslation('legal.termsOfService.contactUs.title', 'اتصل بنا')}
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                {getTranslation('legal.termsOfService.contactUs.content', 'إذا كان لديك أي أسئلة حول شروط الخدمة هذه، يرجى الاتصال بنا على:')}
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  {getTranslation('legal.termsOfService.contactUs.email', 'البريد الإلكتروني: legal@trudat.com')}
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function AboutUsAR() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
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
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-white mb-4">{getTranslation('aboutUs.title', 'حول TruDat')}</h2>
            <p className="text-gray-300">
              {getTranslation('aboutUs.introduction.content', 'TruDat هي منصة استطلاعات ثورية تجمع بين التصويت المُتحقق منه والتحليلات القائمة على الموقع لتوفير رؤى حقيقية وقابلة للتنفيذ للمجتمعات والمنظمات.')}
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.whatIsTruDat.title', 'ما هو TruDat؟')}</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.truDatMeaning.title', 'معنى "TruDat"')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.truDatMeaning.content', '"TruDat" تعني "البيانات الحقيقية" - مما يمثل التزامنا بتوفير معلومات أصيلة ومُتحقق منها من خلال منصة الاستطلاعات المبتكرة لدينا.')}
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.trueData.title', 'فلسفة البيانات الحقيقية')}</h3>
                <p className="text-gray-300">
                  {getTranslation('aboutUs.trueData.content', 'نعتقد أن البيانات الحقيقية تأتي من مصادر مُتحقق منها وتحليلات في الوقت الفعلي، مما يضمن أن كل رؤية نقدمها دقيقة وقابلة للتنفيذ.')}
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.mission.title', 'مهمتنا')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                {getTranslation('aboutUs.mission.content', 'ديمقراطية جمع البيانات وتوفير المجتمعات برؤى مُتحقق منها وقائمة على الموقع تدفع صنع القرار المستنير والتغيير الإيجابي.')}
              </p>
            </div>
          </section>

          {/* How It Works Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.howItWorks.title', 'كيف تعمل')}</h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.verifiedVoting.title', 'التصويت المُتحقق منه')}</h3>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.verifiedVoting.intro', 'بينما يمكن للمستخدمين إدارة حساباتهم عبر الويب، يتم الإدلاء بجميع الأصوات من خلال تطبيقنا للهاتف المحمول. هذا يضمن أن:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.verifiedVoting.b1', 'يُحسب التصويت المتعدد من نفس الجهاز كصوت واحد')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b2', 'يؤدي تغيير صوتك إلى تحديث رأيك في الوقت الفعلي')}</li>
                  <li>• {getTranslation('aboutUs.verifiedVoting.b3', 'تعكس النتائج آراء المجتمع الحقيقية')}</li>
                </ul>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.locationInsights.title', 'رؤى قائمة على الموقع')}</h3>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.locationInsights.intro', 'نستخدم خدمات الموقع لتقديم نتائج ذات صلة ومحلّية:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.locationInsights.b1', 'يتم تصفية الأصوات حسب الموقع لإظهار النتائج ذات الصلة')}</li>
                  <li>• {getTranslation('aboutUs.locationInsights.b2', 'المشاركة العالمية مرحّب بها دائمًا، لكن بعض النتائج ستكون خاصة بالموقع')}</li>
                  <li>• {getTranslation('aboutUs.locationInsights.b3', 'يمكن للمنظمات تتبع الاتجاهات في مناطق محددة')}</li>
                </ul>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">{getTranslation('aboutUs.analytics.title', 'تحليلات في الوقت الحقيقي')}</h3>
                <p className="text-gray-300 mb-4">{getTranslation('aboutUs.analytics.intro', 'توفر منصتنا رؤى فورية:')}</p>
                <ul className="text-gray-300 space-y-2">
                  <li>• {getTranslation('aboutUs.analytics.b1', 'تحديثات مباشرة لنتائج الاستطلاعات والاتجاهات')}</li>
                  <li>• {getTranslation('aboutUs.analytics.b2', 'تصفية حسب الموقع لتمثيل دقيق')}</li>
                  <li>• {getTranslation('aboutUs.analytics.b3', 'تتبع البيانات التاريخية لتحليل الاتجاهات')}</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.security.title', 'الأمان والخصوصية')}</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">{getTranslation('aboutUs.security.intro', 'نلتزم بحماية معلوماتك والحفاظ على سلامة منصتنا:')}</p>
              <ul className="text-gray-300 space-y-2">
                <li>• {getTranslation('aboutUs.security.b1', 'ممارسات أمان وفقًا لمعايير الصناعة لحماية بياناتك')}</li>
                <li>• {getTranslation('aboutUs.security.b2', 'لا نشارك المعلومات الشخصية مع أطراف ثالثة')}</li>
                <li>• {getTranslation('aboutUs.security.b4', 'سياسات خصوصية شفافة وتدابير لحماية البيانات')}</li>
              </ul>
            </div>
          </section>

          {/* Call to Action Section */}
          <section className="mb-12">
            <div className="text-center p-8 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <h2 className="text-2xl font-bold mb-4 text-white">{getTranslation('aboutUs.cta.title', 'شاهد ما يقوله مستخدمونا')}</h2>
              <p className="text-gray-300 mb-6">{getTranslation('aboutUs.cta.description', 'اكتشف كيف تُحدث TruDat فرقًا في المجتمعات حول العالم')}</p>
              <Link
                href="/testimonials"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.cta.viewTestimonials', 'عرض الشهادات')}
              </Link>
            </div>
          </section>

          {/* Membership Tiers Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.tiers.title', 'مستويات العضوية والفوائد')}</h2>
            <p className="text-gray-300 mb-8">{getTranslation('aboutUs.tiers.description', 'قارن ما تحصل عليه في كل مستوى. لمزيد من التفاصيل، راجع صفحة مزايا المستويات.')}</p>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-600">
                <thead>
                  <tr style={{ backgroundColor: colors.background.secondary }}>
                    <th className="border border-gray-600 p-4 text-left text-white">{getTranslation('aboutUs.tiers.headers.tier', 'المستوى')}</th>
                    <th className="border border-gray-600 p-4 text-left text-white">{getTranslation('aboutUs.tiers.headers.activePolls', 'استطلاعات نشطة')}</th>
                    <th className="border border-gray-600 p-4 text-left text-white">{getTranslation('aboutUs.tiers.headers.historicalData', 'البيانات التاريخية')}</th>
                    <th className="border border-gray-600 p-4 text-left text-white">{getTranslation('aboutUs.tiers.headers.analytics', 'التحليلات')}</th>
                    <th className="border border-gray-600 p-4 text-left text-white">{getTranslation('aboutUs.tiers.headers.price', 'السعر')}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr style={{ backgroundColor: colors.background.secondary }}>
                    <td className="border border-gray-600 p-4 text-white">{getTranslation('aboutUs.tiers.rows.bronze', 'برونزي')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">5 {getTranslation('aboutUs.tiers.time.days', 'أيام')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">30 {getTranslation('aboutUs.tiers.time.days', 'أيام')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">{getTranslation('aboutUs.tiers.analytics.basic', 'أساسي')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">{getTranslation('aboutUs.tiers.price.free', 'مجاني')}</td>
                  </tr>
                  <tr style={{ backgroundColor: colors.background.secondary }}>
                    <td className="border border-gray-600 p-4 text-white">{getTranslation('aboutUs.tiers.rows.silver', 'فضي')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">30 {getTranslation('aboutUs.tiers.time.days', 'أيام')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">6 {getTranslation('aboutUs.tiers.time.month', 'شهر')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">{getTranslation('aboutUs.tiers.analytics.basicLocation', 'أساسي + الموقع')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">$9.99/{getTranslation('aboutUs.tiers.time.month', 'شهر')}</td>
                  </tr>
                  <tr style={{ backgroundColor: colors.background.secondary }}>
                    <td className="border border-gray-600 p-4 text-white">{getTranslation('aboutUs.tiers.rows.gold', 'ذهبي')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">90 {getTranslation('aboutUs.tiers.time.days', 'أيام')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">1 {getTranslation('aboutUs.tiers.time.month', 'شهر')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">{getTranslation('aboutUs.tiers.analytics.advanced', 'متقدم')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">$19.99/{getTranslation('aboutUs.tiers.time.month', 'شهر')}</td>
                  </tr>
                  <tr style={{ backgroundColor: colors.background.secondary }}>
                    <td className="border border-gray-600 p-4 text-white">{getTranslation('aboutUs.tiers.rows.platinum', 'بلاتيني')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">365 {getTranslation('aboutUs.tiers.time.days', 'أيام')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">5 {getTranslation('aboutUs.tiers.time.month', 'شهر')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">{getTranslation('aboutUs.tiers.analytics.aiPredictiveCustom', 'ذكاء اصطناعي، تنبؤي، مخصص')}</td>
                    <td className="border border-gray-600 p-4 text-gray-300">$29.99/{getTranslation('aboutUs.tiers.time.month', 'شهر')}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                {getTranslation('aboutUs.tiers.viewBenefits', 'مزايا المستويات')}
              </Link>
            </div>
          </section>

          {/* Legal Links Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">{getTranslation('aboutUs.legal.title', 'البيانات القانونية والسياسات')}</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <Link href="/legal/privacy-policy/ar" className="p-4 rounded-lg shadow block hover:bg-[#2F2F2F]" style={{ backgroundColor: colors.background.secondary }}>
                <span className="text-white">{getTranslation('legal.privacyPolicy.title', 'سياسة الخصوصية')}</span>
              </Link>
              <Link href="/legal/terms-of-service/ar" className="p-4 rounded-lg shadow block hover:bg[#2F2F2F]" style={{ backgroundColor: colors.background.secondary }}>
                <span className="text-white">{getTranslation('legal.termsOfService.title', 'شروط الخدمة')}</span>
              </Link>
              <Link href="/legal/data-protection/ar" className="p-4 rounded-lg shadow block hover:bg-[#2F2F2F]" style={{ backgroundColor: colors.background.secondary }}>
                <span className="text-white">{getTranslation('legal.dataProtection.title', 'حماية البيانات')}</span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
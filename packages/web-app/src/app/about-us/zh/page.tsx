'use client';

import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import * as FiIcons from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { useEffect } from 'react';

export default function $1() {
  const { colors } = useTheme();
  const { data: session } = useSession();
  const router = useRouter();
  const { t, isLoading, language, setLanguage } = useTranslation();

  // Force language to Chinese when on this page
  useEffect(() => {
    if (language !== 'Chinese') {
      setLanguage('Chinese');
    }
  }, [language, setLanguage]);

  // Show loading state while translations are being loaded
  if (isLoading || language !== 'Chinese') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">正在加载中文翻译...</p>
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
            <h2 className="text-2xl font-semibold text-white mb-4">关于 TruDat</h2>
            <p className="text-gray-300">
              TruDat 是一个革命性的调查平台，它将验证投票与基于位置的分析相结合，为社区和组织提供真实且可操作的信息。
            </p>
          </section>

          {/* What is TruDat Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">什么是 TruDat？</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">“TruDat”的含义</h3>
                <p className="text-gray-300">
                  “TruDat”意为“真实数据”——代表我们通过创新的调查平台提供真实和经过验证的信息的承诺。
                </p>
              </div>
              <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
                <h3 className="text-xl font-semibold mb-4 text-white">真实数据哲学</h3>
                <p className="text-gray-300">
                  我们相信真实数据来自经过验证的来源和实时分析，确保我们提供的每个洞察都是准确且可操作的。
                </p>
              </div>
            </div>
          </section>

          {/* Our Mission Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">我们的使命</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300">
                民主化数据收集并为社区提供基于位置的验证信息，推动明智的决策制定和积极的变化。
              </p>
            </div>
          </section>

          {/* Security Section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold mb-6 text-white">安全与隐私</h2>
            <div className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.secondary }}>
              <p className="text-gray-300 mb-4">我们致力于保护您的信息并维护我们平台的完整性：</p>
              <ul className="text-gray-300 space-y-2">
                <li>• 按照行业标准的安全实践来保护您的数据</li>
                <li>• 我们不与第三方共享个人信息</li>
                <li>• 内容审核和不当内容举报机制</li>
                <li>• 透明的隐私政策和数据保护措施</li>
              </ul>
              <div className="mt-6 space-x-4">
                <Link
                  href="/legal/privacy-policy/zh"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  隐私政策
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/data-protection/zh"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  数据保护
                </Link>
                <span className="text-gray-500">|</span>
                <Link
                  href="/legal/terms-of-service/zh"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  服务条款
                </Link>
              </div>
            </div>
          </section>

          {/* Call to Action */}
          <section className="text-center">
            <h2 className="text-2xl font-bold mb-6 text-white">探索我们的套餐</h2>
            <p className="text-gray-300 mb-6">
              从免费的基础功能到高级分析——我们为您的需求提供完美的套餐。
            </p>
            <div className="mt-6 text-center">
              <Link
                href="/benefits"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
              >
                查看套餐优势
              </Link>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
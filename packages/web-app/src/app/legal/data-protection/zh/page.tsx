'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionZH() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            数据保护
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                介绍
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                在TruDat，我们致力于保护您的个人数据并确保您的隐私。本数据保护政策说明了我们如何收集、使用和保护您的信息。
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                数据收集
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                我们收集各种类型的数据来改善我们的服务：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">个人数据（姓名、电子邮件、电话号码）</li>
                <li className="leading-relaxed">位置数据（使用基于位置的功能时）</li>
                <li className="leading-relaxed">使用数据（您如何使用我们的平台）</li>
                <li className="leading-relaxed">调查数据（您创建和参与的调查）</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                数据处理
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                我们处理您的数据用于以下目的：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">提供我们的核心服务</li>
                <li className="leading-relaxed">改善用户体验</li>
                <li className="leading-relaxed">发送通知和更新</li>
                <li className="leading-relaxed">遵守法律义务</li>
                <li className="leading-relaxed">防止欺诈和滥用</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                数据保留
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                我们保留您的数据的时间仅限为提供服务或遵守法律义务所必需的时间。您可以随时请求删除您的数据。
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                数据安全
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                我们实施强大的安全措施来保护您的数据：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">所有数据的端到端加密</li>
                <li className="leading-relaxed">遵守GDPR和CCPA</li>
                <li className="leading-relaxed">多层安全措施</li>
                <li className="leading-relaxed">定期安全审计</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                您的权利
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                您对您的数据拥有以下权利：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">访问您的个人数据</li>
                <li className="leading-relaxed">更正不准确的数据</li>
                <li className="leading-relaxed">请求删除您的数据</li>
                <li className="leading-relaxed">反对处理您的数据</li>
                <li className="leading-relaxed">数据可携带性</li>
                <li className="leading-relaxed">撤回同意</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                联系我们
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                如果您对数据保护有任何问题，请联系我们：
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  电子邮件：data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
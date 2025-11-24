'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyZH() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            隐私政策
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                介绍
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                在TruDat，我们认真对待您的隐私。本隐私政策说明了当您使用我们的平台时，我们如何收集、使用、披露和保护您的信息。
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                我们收集的信息
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                我们收集您直接提供给我们的信息，例如当您创建账户、参与调查或与我们联系时。这可能包括：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">联系信息（姓名、电子邮件地址、电话号码）</li>
                <li className="leading-relaxed">账户信息（用户名、密码）</li>
                <li className="leading-relaxed">您创建的内容（调查、评论、回复）</li>
                <li className="leading-relaxed">位置信息（使用基于位置的功能时）</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                我们如何使用您的信息
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                我们使用收集的信息用于：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">提供、维护和改进我们的服务</li>
                <li className="leading-relaxed">处理交易并发送相关信息</li>
                <li className="leading-relaxed">发送技术通知、更新和管理消息</li>
                <li className="leading-relaxed">回应您的评论和问题</li>
                <li className="leading-relaxed">个性化您的体验并提供相关内容</li>
                <li className="leading-relaxed">检测、调查和防止欺诈活动</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                信息共享
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                我们不会向第三方出售、出租或共享您的个人信息，除非：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">获得您的明确同意</li>
                <li className="leading-relaxed">履行法律义务</li>
                <li className="leading-relaxed">保护我们的权利和安全</li>
                <li className="leading-relaxed">与帮助我们运营平台的服务提供商共享</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                数据安全
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                我们实施适当的技术和组织安全措施来保护您的个人信息免受未经授权的访问、修改、披露或破坏。
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                您的权利
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                您有权：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">访问您的个人信息</li>
                <li className="leading-relaxed">更正不准确的信息</li>
                <li className="leading-relaxed">请求删除您的信息</li>
                <li className="leading-relaxed">反对处理您的信息</li>
                <li className="leading-relaxed">数据可携带性</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Cookie和类似技术
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                我们使用Cookie和类似技术来改善您的体验、分析网站使用情况并个性化内容。您可以通过浏览器设置控制Cookie的使用。
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                联系我们
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                如果您对本隐私政策有任何问题，请联系我们：
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  电子邮件：privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
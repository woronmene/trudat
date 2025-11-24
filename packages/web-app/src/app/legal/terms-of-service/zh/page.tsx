'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceZH() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            服务条款
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                同意条款
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                通过访问或使用TruDat，您同意遵守这些服务条款以及所有适用的法律和法规。如果您不同意这些条款中的任何一条，您将被禁止使用或访问本网站。
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                使用许可
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                特此授予临时使用TruDat用于个人、非商业目的的许可。这是许可的授予，而不是所有权的转让，在此许可下您不得：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">修改或复制材料</li>
                <li className="leading-relaxed">将材料用于商业目的</li>
                <li className="leading-relaxed">尝试对TruDat上的软件进行反编译或逆向工程</li>
                <li className="leading-relaxed">从材料中删除版权或其他专有权声明</li>
                <li className="leading-relaxed">将材料转让给其他人或在其他服务器上"镜像"</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                用户责任
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                作为TruDat的用户，您同意：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">提供准确和完整的信息</li>
                <li className="leading-relaxed">确保您账户的安全</li>
                <li className="leading-relaxed">不将服务用于非法目的</li>
                <li className="leading-relaxed">不干扰服务的正常运行</li>
                <li className="leading-relaxed">不尝试获得对服务部分的未经授权访问</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                内容指南
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                您对在TruDat上发布的所有内容负责。内容不得：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">违反法律或法规</li>
                <li className="leading-relaxed">侵犯知识产权</li>
                <li className="leading-relaxed">包含仇恨言论或歧视性内容</li>
                <li className="leading-relaxed">包含他人的个人信息</li>
                <li className="leading-relaxed">是垃圾邮件或商业广告</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                终止
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                我们可以立即终止或暂停您对TruDat的访问，恕不另行通知或承担任何责任，包括但不限于您违反条款的情况。
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                条款变更
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                我们保留随时修改这些条款的权利。我们将通过在本页面上发布新的服务条款来通知用户重大变更。
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                移动投票要求
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                投票仅通过TruDat移动应用程序提供。要参与调查，必须满足以下要求：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">投票仅通过官方TruDat移动应用程序提供</li>
                <li className="leading-relaxed">必须在您的移动设备上启用位置服务</li>
                <li className="leading-relaxed">位置服务对于地理分析是必需的</li>
                <li className="leading-relaxed">网络浏览器访问仅限于查看调查结果</li>
                <li className="leading-relaxed">没有位置数据的投票将被拒绝</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                联系我们
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                如果您对这些服务条款有任何问题，请联系我们：
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  电子邮件：legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
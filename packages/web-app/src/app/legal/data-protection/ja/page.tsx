'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionJA() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            データ保護
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                はじめに
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDatでは、お客様の個人データを保護し、プライバシーを確保することに取り組んでいます。このデータ保護ポリシーは、お客様の情報をどのように収集、使用、保護するかを説明しています。
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                データ収集
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                サービスを改善するために、さまざまな種類のデータを収集します：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">個人データ（氏名、メール、電話番号）</li>
                <li className="leading-relaxed">位置データ（位置ベースの機能を使用する場合）</li>
                <li className="leading-relaxed">使用データ（プラットフォームの使用方法）</li>
                <li className="leading-relaxed">アンケートデータ（作成・参加するアンケート）</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                データ処理
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様のデータを以下の目的で処理します：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">コアサービスの提供</li>
                <li className="leading-relaxed">ユーザーエクスペリエンスの向上</li>
                <li className="leading-relaxed">通知とアップデートの送信</li>
                <li className="leading-relaxed">法的義務の遵守</li>
                <li className="leading-relaxed">不正行為と悪用の防止</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                データ保持
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様のデータは、サービス提供または法的義務遵守に必要な期間のみ保持します。お客様はいつでもデータの削除を要求できます。
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                データセキュリティ
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様のデータを保護するために、強力なセキュリティ対策を実施しています：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">すべてのデータのエンドツーエンド暗号化</li>
                <li className="leading-relaxed">GDPRとCCPAの遵守</li>
                <li className="leading-relaxed">多層セキュリティ対策</li>
                <li className="leading-relaxed">定期的なセキュリティ監査</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                お客様の権利
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様のデータに関して以下の権利があります：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">個人データへのアクセス</li>
                <li className="leading-relaxed">不正確なデータの訂正</li>
                <li className="leading-relaxed">データの削除要求</li>
                <li className="leading-relaxed">データ処理への異議申し立て</li>
                <li className="leading-relaxed">データの可搬性</li>
                <li className="leading-relaxed">同意の撤回</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                お問い合わせ
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                データ保護についてご質問がございましたら、以下までお問い合わせください：
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  メール: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
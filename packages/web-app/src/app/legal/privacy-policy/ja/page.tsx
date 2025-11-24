'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyJA() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            プライバシーポリシー
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                はじめに
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDatでは、お客様のプライバシーを重視しています。このプライバシーポリシーは、当社のプラットフォームをご利用いただく際に、お客様の情報をどのように収集、使用、開示、保護するかを説明しています。
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                収集する情報
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                アカウント作成、アンケートへの参加、当社との連絡など、お客様が直接提供される情報を収集します。これには以下が含まれる場合があります：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">連絡先情報（氏名、メールアドレス、電話番号）</li>
                <li className="leading-relaxed">アカウント情報（ユーザー名、パスワード）</li>
                <li className="leading-relaxed">お客様が作成するコンテンツ（アンケート、コメント、回答）</li>
                <li className="leading-relaxed">位置情報（位置ベースの機能を使用する場合）</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                情報の使用方法
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                収集した情報は以下の目的で使用します：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">サービスの提供、維持、改善</li>
                <li className="leading-relaxed">取引の処理と関連情報の送信</li>
                <li className="leading-relaxed">技術通知、アップデート、管理メッセージの送信</li>
                <li className="leading-relaxed">お客様のコメントや質問への回答</li>
                <li className="leading-relaxed">お客様の体験のパーソナライズと関連コンテンツの提供</li>
                <li className="leading-relaxed">不正行為の検出、調査、防止</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                情報の共有
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様の個人情報を第三者に販売、賃貸、共有することはありません。ただし、以下を除きます：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">お客様の明示的な同意がある場合</li>
                <li className="leading-relaxed">法的義務を履行するため</li>
                <li className="leading-relaxed">当社の権利とセキュリティを保護するため</li>
                <li className="leading-relaxed">当社のプラットフォーム運営を支援するサービスプロバイダーとの共有</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                データセキュリティ
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様の個人情報を不正アクセス、改ざん、開示、破壊から保護するため、適切な技術的および組織的安全対策を実施しています。
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                お客様の権利
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様には以下の権利があります：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">個人情報へのアクセス</li>
                <li className="leading-relaxed">不正確な情報の訂正</li>
                <li className="leading-relaxed">情報の削除要求</li>
                <li className="leading-relaxed">情報処理への異議申し立て</li>
                <li className="leading-relaxed">データの可搬性</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Cookieと類似技術
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様の体験を向上させ、ウェブサイトの使用状況を分析し、コンテンツをパーソナライズするために、Cookieと類似技術を使用しています。ブラウザの設定でCookieの使用を制御できます。
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                お問い合わせ
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                このプライバシーポリシーについてご質問がございましたら、以下までお問い合わせください：
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  メール: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
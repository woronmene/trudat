'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceJA() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            利用規約
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                利用規約への同意
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDatにアクセスまたは使用することにより、お客様はこれらの利用規約およびすべての適用される法律および規制に従うことに同意します。これらの条件のいずれかに同意されない場合、このウェブサイトの使用またはアクセスは禁止されています。
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                使用ライセンス
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDatを個人的、非商業的目的で一時的に使用する許可が付与されます。これはライセンスの付与であり、所有権の譲渡ではありません。このライセンスの下で、お客様は以下を行うことはできません：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">資料の変更または複製</li>
                <li className="leading-relaxed">商業目的での資料の使用</li>
                <li className="leading-relaxed">TruDat上のソフトウェアの逆コンパイルまたはリバースエンジニアリングの試行</li>
                <li className="leading-relaxed">資料からの著作権またはその他の所有権通知の削除</li>
                <li className="leading-relaxed">資料の他の人への譲渡または他のサーバーでの「ミラーリング」</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                ユーザーの責任
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDatのユーザーとして、お客様は以下に同意します：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">正確で完全な情報の提供</li>
                <li className="leading-relaxed">アカウントのセキュリティの維持</li>
                <li className="leading-relaxed">違法目的でのサービスの非使用</li>
                <li className="leading-relaxed">サービスの適切な機能への干渉の回避</li>
                <li className="leading-relaxed">サービスの一部への不正アクセスの試行の回避</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                コンテンツガイドライン
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                お客様は、TruDatで公開するすべてのコンテンツに責任があります。コンテンツは以下であってはなりません：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">法律または規制の違反</li>
                <li className="leading-relaxed">知的財産権の侵害</li>
                <li className="leading-relaxed">ヘイトスピーチまたは差別的なコンテンツの含有</li>
                <li className="leading-relaxed">他の人の個人情報の含有</li>
                <li className="leading-relaxed">スパムまたは商業広告</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                終了
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                当社は、事前通知または責任なしで、いかなる理由でもTruDatへのお客様のアクセスを即座に終了または停止することができます。これには、利用規約の違反が含まれますが、これに限定されません。
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                利用規約の変更
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                当社は、これらの条件をいつでも変更する権利を留保します。重要な変更については、このページに新しい利用規約を掲載することでユーザーに通知します。
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                モバイル投票の要件
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                投票はTruDatモバイルアプリでのみ利用可能です。アンケートに参加するには、以下の要件を満たす必要があります：
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">投票は公式TruDatモバイルアプリでのみ利用可能</li>
                <li className="leading-relaxed">モバイルデバイスで位置情報サービスを有効にする必要があります</li>
                <li className="leading-relaxed">地理的分析には位置情報サービスが必要です</li>
                <li className="leading-relaxed">ウェブブラウザアクセスはアンケート結果の表示に限定されます</li>
                <li className="leading-relaxed">位置情報データのない投票は拒否されます</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                お問い合わせ
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                これらの利用規約についてご質問がございましたら、以下までお問い合わせください：
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  メール: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
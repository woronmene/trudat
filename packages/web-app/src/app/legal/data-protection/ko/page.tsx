'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionKO() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            데이터 보호
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                소개
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat에서는 귀하의 개인 데이터를 보호하고 개인정보를 보장하는 데 전념하고 있습니다. 이 데이터 보호 정책은 귀하의 정보를 어떻게 수집, 사용 및 보호하는지 설명합니다.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                데이터 수집
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                서비스를 개선하기 위해 다양한 유형의 데이터를 수집합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">개인 데이터 (이름, 이메일, 전화번호)</li>
                <li className="leading-relaxed">위치 데이터 (위치 기반 기능 사용 시)</li>
                <li className="leading-relaxed">사용 데이터 (플랫폼 사용 방법)</li>
                <li className="leading-relaxed">설문조사 데이터 (생성하고 참여하는 설문조사)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                데이터 처리
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 데이터를 다음 목적으로 처리합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">핵심 서비스 제공</li>
                <li className="leading-relaxed">사용자 경험 개선</li>
                <li className="leading-relaxed">알림 및 업데이트 전송</li>
                <li className="leading-relaxed">법적 의무 준수</li>
                <li className="leading-relaxed">사기 및 남용 방지</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                데이터 보관
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 데이터는 서비스 제공 또는 법적 의무 준수에 필요한 기간 동안만 보관합니다. 언제든지 데이터 삭제를 요청할 수 있습니다.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                데이터 보안
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 데이터를 보호하기 위해 강력한 보안 조치를 구현합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">모든 데이터에 대한 엔드투엔드 암호화</li>
                <li className="leading-relaxed">GDPR 및 CCPA 준수</li>
                <li className="leading-relaxed">다층 보안 조치</li>
                <li className="leading-relaxed">정기적인 보안 감사</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                귀하의 권리
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 데이터에 대해 다음과 같은 권리를 가집니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">개인 데이터에 대한 접근</li>
                <li className="leading-relaxed">부정확한 데이터 수정</li>
                <li className="leading-relaxed">데이터 삭제 요청</li>
                <li className="leading-relaxed">데이터 처리에 대한 이의제기</li>
                <li className="leading-relaxed">데이터 이식성</li>
                <li className="leading-relaxed">동의 철회</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                문의하기
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                데이터 보호에 대한 질문이 있으시면 다음으로 문의해 주세요:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  이메일: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
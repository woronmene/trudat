'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceKO() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            이용약관
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                약관 동의
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat에 접근하거나 사용함으로써 귀하는 이 이용약관과 모든 적용 가능한 법률 및 규정을 준수하는 것에 동의합니다. 이 조건 중 어느 하나에 동의하지 않는 경우, 이 웹사이트를 사용하거나 접근하는 것이 금지됩니다.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                사용 라이선스
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                개인적이고 비상업적인 목적으로 TruDat를 일시적으로 사용할 수 있는 권한이 부여됩니다. 이는 라이선스의 부여이며, 소유권의 이전이 아닙니다. 이 라이선스 하에서 귀하는 다음을 할 수 없습니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">자료의 수정 또는 복사</li>
                <li className="leading-relaxed">상업적 목적으로 자료 사용</li>
                <li className="leading-relaxed">TruDat의 소프트웨어를 역컴파일하거나 리버스 엔지니어링하려는 시도</li>
                <li className="leading-relaxed">자료에서 저작권 또는 기타 소유권 고지 제거</li>
                <li className="leading-relaxed">자료를 다른 사람에게 양도하거나 다른 서버에 "미러링"</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                사용자 책임
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat의 사용자로서 귀하는 다음에 동의합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">정확하고 완전한 정보 제공</li>
                <li className="leading-relaxed">계정 보안 유지</li>
                <li className="leading-relaxed">불법적 목적으로 서비스 사용 금지</li>
                <li className="leading-relaxed">서비스의 적절한 기능 방해 금지</li>
                <li className="leading-relaxed">서비스의 일부에 대한 무단 접근 시도 금지</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                콘텐츠 가이드라인
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하는 TruDat에 게시하는 모든 콘텐츠에 대해 책임이 있습니다. 콘텐츠는 다음이 아니어야 합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">법률 또는 규정 위반</li>
                <li className="leading-relaxed">지적재산권 침해</li>
                <li className="leading-relaxed">증오 발언 또는 차별적 콘텐츠 포함</li>
                <li className="leading-relaxed">타인의 개인정보 포함</li>
                <li className="leading-relaxed">스팸 또는 상업적 광고</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                해지
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                당사는 사전 통지나 책임 없이 어떤 이유로든 TruDat에 대한 귀하의 접근을 즉시 종료하거나 일시정지할 수 있습니다. 여기에는 약관 위반이 포함되지만 이에 국한되지 않습니다.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                약관 변경
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                당사는 언제든지 이 약관을 수정할 권리를 보유합니다. 중요한 변경사항에 대해서는 이 페이지에 새로운 이용약관을 게시하여 사용자에게 알립니다.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                모바일 투표 요구사항
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                투표는 TruDat 모바일 앱을 통해서만 제공됩니다. 설문조사에 참여하려면 다음 요구사항을 충족해야 합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">투표는 공식 TruDat 모바일 앱을 통해서만 제공됩니다</li>
                <li className="leading-relaxed">모바일 기기에서 위치 서비스를 활성화해야 합니다</li>
                <li className="leading-relaxed">지리적 분석을 위해 위치 서비스가 필요합니다</li>
                <li className="leading-relaxed">웹 브라우저 접근은 설문조사 결과 보기에만 제한됩니다</li>
                <li className="leading-relaxed">위치 데이터가 없는 투표는 거부됩니다</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                문의하기
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                이 이용약관에 대한 질문이 있으시면 다음으로 문의해 주세요:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  이메일: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
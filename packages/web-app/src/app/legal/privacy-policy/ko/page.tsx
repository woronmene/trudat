'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyKO() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            개인정보 보호정책
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                소개
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat에서는 귀하의 개인정보를 중요하게 생각합니다. 이 개인정보 보호정책은 당사 플랫폼을 사용할 때 귀하의 정보를 어떻게 수집, 사용, 공개 및 보호하는지 설명합니다.
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                수집하는 정보
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                계정 생성, 설문조사 참여, 당사와의 소통 등 귀하가 직접 제공하는 정보를 수집합니다. 여기에는 다음이 포함될 수 있습니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">연락처 정보 (이름, 이메일 주소, 전화번호)</li>
                <li className="leading-relaxed">계정 정보 (사용자명, 비밀번호)</li>
                <li className="leading-relaxed">귀하가 생성하는 콘텐츠 (설문조사, 댓글, 답변)</li>
                <li className="leading-relaxed">위치 정보 (위치 기반 기능 사용 시)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                정보 사용 방법
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                수집한 정보는 다음 목적으로 사용합니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">서비스 제공, 유지 및 개선</li>
                <li className="leading-relaxed">거래 처리 및 관련 정보 전송</li>
                <li className="leading-relaxed">기술 알림, 업데이트 및 관리 메시지 전송</li>
                <li className="leading-relaxed">귀하의 댓글 및 질문에 대한 응답</li>
                <li className="leading-relaxed">귀하의 경험 개인화 및 관련 콘텐츠 제공</li>
                <li className="leading-relaxed">사기 행위 감지, 조사 및 방지</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                정보 공유
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 개인정보를 제3자에게 판매, 임대 또는 공유하지 않습니다. 단, 다음의 경우는 예외입니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">귀하의 명시적 동의가 있는 경우</li>
                <li className="leading-relaxed">법적 의무 이행을 위해</li>
                <li className="leading-relaxed">당사의 권리 및 보안을 보호하기 위해</li>
                <li className="leading-relaxed">당사 플랫폼 운영을 돕는 서비스 제공업체와의 공유</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                데이터 보안
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 개인정보를 무단 접근, 변경, 공개 또는 파괴로부터 보호하기 위해 적절한 기술적 및 조직적 보안 조치를 구현합니다.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                귀하의 권리
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하는 다음의 권리를 가집니다:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">개인정보에 대한 접근</li>
                <li className="leading-relaxed">부정확한 정보 수정</li>
                <li className="leading-relaxed">정보 삭제 요청</li>
                <li className="leading-relaxed">정보 처리에 대한 이의제기</li>
                <li className="leading-relaxed">데이터 이식성</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                쿠키 및 유사 기술
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                귀하의 경험을 개선하고, 웹사이트 사용을 분석하며, 콘텐츠를 개인화하기 위해 쿠키 및 유사 기술을 사용합니다. 브라우저 설정을 통해 쿠키 사용을 제어할 수 있습니다.
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                문의하기
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                이 개인정보 보호정책에 대한 질문이 있으시면 다음으로 문의해 주세요:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  이메일: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
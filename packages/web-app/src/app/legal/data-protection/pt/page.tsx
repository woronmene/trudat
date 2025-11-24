'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionPT() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Proteção de Dados
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Introdução
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Na TruDat, estamos comprometidos em proteger seus dados pessoais e garantir sua privacidade. Esta política de proteção de dados explica como coletamos, usamos e protegemos suas informações.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Coleta de Dados
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Coletamos diferentes tipos de dados para melhorar nossos serviços:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Dados pessoais (nome, e-mail, número de telefone)</li>
                <li className="leading-relaxed">Dados de localização (ao usar recursos baseados em localização)</li>
                <li className="leading-relaxed">Dados de uso (como você usa nossa plataforma)</li>
                <li className="leading-relaxed">Dados de pesquisa (pesquisas que você cria e participa)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Processamento de Dados
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Processamos seus dados para os seguintes propósitos:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Fornecer nossos serviços principais</li>
                <li className="leading-relaxed">Melhorar a experiência do usuário</li>
                <li className="leading-relaxed">Enviar notificações e atualizações</li>
                <li className="leading-relaxed">Cumprir obrigações legais</li>
                <li className="leading-relaxed">Prevenir fraudes e abusos</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Retenção de Dados
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Mantemos seus dados apenas pelo tempo necessário para fornecer nossos serviços ou cumprir obrigações legais. Você pode solicitar a exclusão de seus dados a qualquer momento.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Segurança de Dados
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Implementamos medidas de segurança robustas para proteger seus dados:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Criptografia end-to-end para todos os dados</li>
                <li className="leading-relaxed">Conformidade com GDPR e CCPA</li>
                <li className="leading-relaxed">Medidas de segurança em camadas</li>
                <li className="leading-relaxed">Auditorias de segurança regulares</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Seus Direitos
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Você tem os seguintes direitos sobre seus dados:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Acessar seus dados pessoais</li>
                <li className="leading-relaxed">Corrigir dados imprecisos</li>
                <li className="leading-relaxed">Solicitar a exclusão de seus dados</li>
                <li className="leading-relaxed">Opor-se ao processamento de seus dados</li>
                <li className="leading-relaxed">Portabilidade de dados</li>
                <li className="leading-relaxed">Revogar consentimento</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Entre em Contato
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Se você tiver perguntas sobre proteção de dados, entre em contato conosco em:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  E-mail: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
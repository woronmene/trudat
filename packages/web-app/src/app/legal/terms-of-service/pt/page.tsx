'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServicePT() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Termos de Serviço
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Aceitação dos Termos
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Ao acessar ou usar o TruDat, você concorda em cumprir estes Termos de Serviço e todas as leis e regulamentos aplicáveis. Se você não concordar com qualquer uma dessas condições, fica proibido de usar ou acessar este site.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Licença de Uso
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                É concedida permissão para usar o TruDat temporariamente para fins pessoais e não comerciais. Esta é a concessão de uma licença, não a transferência de propriedade, e sob esta licença você não pode:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Modificar ou copiar os materiais</li>
                <li className="leading-relaxed">Usar os materiais para fins comerciais</li>
                <li className="leading-relaxed">Tentar descompilar ou fazer engenharia reversa do software no TruDat</li>
                <li className="leading-relaxed">Remover avisos de direitos autorais ou outros avisos de propriedade dos materiais</li>
                <li className="leading-relaxed">Transferir os materiais para outra pessoa ou "espelhá-los" em outro servidor</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Responsabilidades do Usuário
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Como usuário do TruDat, você concorda em:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Fornecer informações precisas e completas</li>
                <li className="leading-relaxed">Manter a segurança de sua conta</li>
                <li className="leading-relaxed">Não usar o serviço para fins ilegais</li>
                <li className="leading-relaxed">Não interferir no funcionamento adequado do serviço</li>
                <li className="leading-relaxed">Não tentar obter acesso não autorizado a partes do serviço</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Diretrizes de Conteúdo
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Você é responsável por todo o conteúdo que publica no TruDat. O conteúdo não deve:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Violar leis ou regulamentos</li>
                <li className="leading-relaxed">Violar direitos de propriedade intelectual</li>
                <li className="leading-relaxed">Conter discurso de ódio ou conteúdo discriminatório</li>
                <li className="leading-relaxed">Conter informações pessoais de outros</li>
                <li className="leading-relaxed">Ser spam ou publicidade comercial</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Rescisão
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Podemos encerrar ou suspender imediatamente seu acesso ao TruDat sem aviso prévio ou responsabilidade por qualquer motivo, incluindo sem limitação se você violar os termos.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Alterações nos Termos
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Reservamo-nos o direito de modificar estes termos a qualquer momento. Notificaremos os usuários sobre mudanças substanciais publicando os novos Termos de Serviço nesta página.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Requisitos para Votação Mobile
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                A votação está disponível exclusivamente através do aplicativo móvel TruDat. Os seguintes requisitos devem ser atendidos para participar das pesquisas:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">A votação está disponível apenas através do aplicativo móvel oficial TruDat</li>
                <li className="leading-relaxed">Os serviços de localização devem estar habilitados em seu dispositivo móvel</li>
                <li className="leading-relaxed">Os serviços de localização são necessários para análises geográficas</li>
                <li className="leading-relaxed">O acesso via navegador web é limitado à visualização dos resultados das pesquisas</li>
                <li className="leading-relaxed">Votos sem dados de localização serão rejeitados</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Entre em Contato
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Se você tiver perguntas sobre estes Termos de Serviço, entre em contato conosco em:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  E-mail: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
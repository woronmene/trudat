'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceRU() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Условия использования
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Согласие с условиями
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Получая доступ к TruDat или используя его, вы соглашаетесь соблюдать эти Условия использования и все применимые законы и правила. Если вы не согласны с любым из этих условий, вам запрещается использовать или получать доступ к этому веб-сайту.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Лицензия на использование
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Разрешается временное использование TruDat для личных, некоммерческих целей. Это предоставление лицензии, а не передача права собственности, и в соответствии с этой лицензией вы не можете:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Изменять или копировать материалы</li>
                <li className="leading-relaxed">Использовать материалы в коммерческих целях</li>
                <li className="leading-relaxed">Пытаться декомпилировать или проводить обратную инженерию программного обеспечения на TruDat</li>
                <li className="leading-relaxed">Удалять уведомления об авторских правах или другие уведомления о собственности из материалов</li>
                <li className="leading-relaxed">Передавать материалы другому лицу или "зеркалить" их на другом сервере</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Обязанности пользователя
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Как пользователь TruDat, вы соглашаетесь:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Предоставлять точную и полную информацию</li>
                <li className="leading-relaxed">Обеспечивать безопасность вашего аккаунта</li>
                <li className="leading-relaxed">Не использовать сервис для незаконных целей</li>
                <li className="leading-relaxed">Не мешать правильной работе сервиса</li>
                <li className="leading-relaxed">Не пытаться получить несанкционированный доступ к частям сервиса</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Рекомендации по контенту
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Вы несете ответственность за весь контент, который публикуете на TruDat. Контент не должен:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Нарушать законы или правила</li>
                <li className="leading-relaxed">Нарушать права интеллектуальной собственности</li>
                <li className="leading-relaxed">Содержать разжигание ненависти или дискриминационный контент</li>
                <li className="leading-relaxed">Содержать личную информацию других лиц</li>
                <li className="leading-relaxed">Быть спамом или коммерческой рекламой</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Прекращение
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы можем немедленно прекратить или приостановить ваш доступ к TruDat без предварительного уведомления или ответственности по любой причине, включая, но не ограничиваясь, нарушение условий.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Изменения в условиях
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы оставляем за собой право изменять эти условия в любое время. Мы будем уведомлять пользователей о существенных изменениях, публикуя новые Условия использования на этой странице.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Требования для мобильного голосования
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Голосование доступно исключительно через мобильное приложение TruDat. Для участия в опросах должны быть выполнены следующие требования:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Голосование доступно только через официальное мобильное приложение TruDat</li>
                <li className="leading-relaxed">Службы геолокации должны быть включены на вашем мобильном устройстве</li>
                <li className="leading-relaxed">Службы геолокации необходимы для географического анализа</li>
                <li className="leading-relaxed">Доступ через веб-браузер ограничен просмотром результатов опросов</li>
                <li className="leading-relaxed">Голоса без данных о местоположении будут отклонены</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Свяжитесь с нами
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Если у вас есть вопросы об этих Условиях использования, свяжитесь с нами:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Электронная почта: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
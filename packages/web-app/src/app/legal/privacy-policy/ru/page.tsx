'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyRU() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Политика конфиденциальности
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Введение
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                В TruDat мы серьезно относимся к вашей конфиденциальности. Эта Политика конфиденциальности объясняет, как мы собираем, используем, раскрываем и защищаем вашу информацию при использовании нашей платформы.
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Информация, которую мы собираем
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы собираем информацию, которую вы предоставляете нам напрямую, например, при создании аккаунта, участии в опросах или общении с нами. Это может включать:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Контактную информацию (имя, адрес электронной почты, номер телефона)</li>
                <li className="leading-relaxed">Информацию об аккаунте (имя пользователя, пароль)</li>
                <li className="leading-relaxed">Создаваемый вами контент (опросы, комментарии, ответы)</li>
                <li className="leading-relaxed">Информацию о местоположении (при использовании функций, основанных на местоположении)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Как мы используем вашу информацию
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы используем собранную информацию для:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Предоставления, поддержки и улучшения наших услуг</li>
                <li className="leading-relaxed">Обработки транзакций и отправки соответствующей информации</li>
                <li className="leading-relaxed">Отправки технических уведомлений, обновлений и административных сообщений</li>
                <li className="leading-relaxed">Ответов на ваши комментарии и вопросы</li>
                <li className="leading-relaxed">Персонализации вашего опыта и предоставления соответствующего контента</li>
                <li className="leading-relaxed">Обнаружения, расследования и предотвращения мошеннической деятельности</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Обмен информацией
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы не продаем, не сдаем в аренду и не делимся вашей личной информацией с третьими лицами, за исключением:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">С вашего явного согласия</li>
                <li className="leading-relaxed">Для выполнения юридических обязательств</li>
                <li className="leading-relaxed">Для защиты наших прав и безопасности</li>
                <li className="leading-relaxed">С поставщиками услуг, которые помогают нам управлять нашей платформой</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Безопасность данных
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы применяем соответствующие технические и организационные меры безопасности для защиты вашей личной информации от несанкционированного доступа, изменения, раскрытия или уничтожения.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Ваши права
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Вы имеете право:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Получить доступ к вашей личной информации</li>
                <li className="leading-relaxed">Исправить неточную информацию</li>
                <li className="leading-relaxed">Запросить удаление вашей информации</li>
                <li className="leading-relaxed">Возразить против обработки вашей информации</li>
                <li className="leading-relaxed">Переносимость данных</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Файлы cookie и аналогичные технологии
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы используем файлы cookie и аналогичные технологии для улучшения вашего опыта, анализа использования веб-сайта и персонализации контента. Вы можете контролировать использование файлов cookie через настройки вашего браузера.
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Свяжитесь с нами
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Если у вас есть вопросы об этой Политике конфиденциальности, свяжитесь с нами:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Электронная почта: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
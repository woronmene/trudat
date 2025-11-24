'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionRU() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Защита данных
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Введение
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                В TruDat мы стремимся защищать ваши личные данные и обеспечивать вашу конфиденциальность. Эта политика защиты данных объясняет, как мы собираем, используем и защищаем вашу информацию.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Сбор данных
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы собираем различные типы данных для улучшения наших услуг:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Личные данные (имя, электронная почта, номер телефона)</li>
                <li className="leading-relaxed">Данные о местоположении (при использовании функций, основанных на местоположении)</li>
                <li className="leading-relaxed">Данные об использовании (как вы используете нашу платформу)</li>
                <li className="leading-relaxed">Данные опросов (опросы, которые вы создаете и в которых участвуете)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Обработка данных
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы обрабатываем ваши данные для следующих целей:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Предоставление наших основных услуг</li>
                <li className="leading-relaxed">Улучшение пользовательского опыта</li>
                <li className="leading-relaxed">Отправка уведомлений и обновлений</li>
                <li className="leading-relaxed">Соблюдение юридических обязательств</li>
                <li className="leading-relaxed">Предотвращение мошенничества и злоупотреблений</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Хранение данных
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы храним ваши данные только в течение времени, необходимого для предоставления наших услуг или соблюдения юридических обязательств. Вы можете запросить удаление ваших данных в любое время.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Безопасность данных
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Мы применяем надежные меры безопасности для защиты ваших данных:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Сквозное шифрование для всех данных</li>
                <li className="leading-relaxed">Соблюдение GDPR и CCPA</li>
                <li className="leading-relaxed">Многоуровневые меры безопасности</li>
                <li className="leading-relaxed">Регулярные аудиты безопасности</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Ваши права
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Вы имеете следующие права в отношении ваших данных:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Доступ к вашим личным данным</li>
                <li className="leading-relaxed">Исправление неточных данных</li>
                <li className="leading-relaxed">Запрос на удаление ваших данных</li>
                <li className="leading-relaxed">Возражение против обработки ваших данных</li>
                <li className="leading-relaxed">Переносимость данных</li>
                <li className="leading-relaxed">Отзыв согласия</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Свяжитесь с нами
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Если у вас есть вопросы о защите данных, свяжитесь с нами:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Электронная почта: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
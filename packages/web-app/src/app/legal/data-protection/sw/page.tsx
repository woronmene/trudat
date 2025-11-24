'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionSW() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Ulinzi wa Data
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Utangulizi
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Katika TruDat, tumejitolea kulinda data yako ya kibinafsi na kuhakikisha faragha yako. Sera hii ya ulinzi wa data inaelezea jinsi tunavyokusanya, kutumia na kulinda maelezo yako.
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Ukusanyaji wa Data
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunakusanya aina mbalimbali za data kuboresha huduma zetu:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Data ya kibinafsi (jina, barua pepe, nambari ya simu)</li>
                <li className="leading-relaxed">Data ya eneo (unapotumia vipengele vinavyotegemea eneo)</li>
                <li className="leading-relaxed">Data ya matumizi (jinsi unavyotumia jukwaa letu)</li>
                <li className="leading-relaxed">Data ya uchaguzi (uchaguzi unaounda na kushiriki)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Usindikaji wa Data
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunasindika data yako kwa madhumuni yafuatayo:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kutoa huduma zetu za msingi</li>
                <li className="leading-relaxed">Kuboresha uzoefu wa mtumiaji</li>
                <li className="leading-relaxed">Kutuma arifa na sasisho</li>
                <li className="leading-relaxed">Kufuata majukumu ya kisheria</li>
                <li className="leading-relaxed">Kuzuia udanganyifu na matumizi mabaya</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Uhifadhi wa Data
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunahifadhi data yako kwa muda tu unaohitajika kutoa huduma zetu au kufuata majukumu ya kisheria. Unaweza kuomba kufutwa kwa data yako wakati wowote.
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Usalama wa Data
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunatumia hatua za usalama nguvu kulinda data yako:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Ufunguo wa mwisho-hadi-mwisho kwa data yote</li>
                <li className="leading-relaxed">Kufuata GDPR na CCPA</li>
                <li className="leading-relaxed">Hatua za usalama za ngazi nyingi</li>
                <li className="leading-relaxed">Ukaguzi wa usalama wa mara kwa mara</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Haki Zako
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Una haki zifuatazo kuhusu data yako:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kupata data yako ya kibinafsi</li>
                <li className="leading-relaxed">Kusahihisha data isiyo sahihi</li>
                <li className="leading-relaxed">Kuomba kufutwa kwa data yako</li>
                <li className="leading-relaxed">Kupinga usindikaji wa data yako</li>
                <li className="leading-relaxed">Uhamishaji wa data</li>
                <li className="leading-relaxed">Kurejesha idhini</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Wasiliana Nasi
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Ikiwa una maswali kuhusu ulinzi wa data, tafadhali wasiliana nasi:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Barua pepe: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
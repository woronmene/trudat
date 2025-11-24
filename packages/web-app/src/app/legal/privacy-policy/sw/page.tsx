'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicySW() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Sera ya Faragha
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Utangulizi
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Katika TruDat, tunachukua faragha yako kwa uzito. Sera hii ya Faragha inaelezea jinsi tunavyokusanya, kutumia, kufichua na kulinda maelezo yako unapotumia jukwaa letu.
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Maelezo Tunayokusanya
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunakusanya maelezo ambayo unatupa moja kwa moja, kama vile unapounda akaunti, kushiriki katika uchaguzi au kuwasiliana nasi. Hii inaweza kujumuisha:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Maelezo ya mawasiliano (jina, anwani ya barua pepe, nambari ya simu)</li>
                <li className="leading-relaxed">Maelezo ya akaunti (jina la mtumiaji, neno la siri)</li>
                <li className="leading-relaxed">Maudhui unayounda (uchaguzi, maoni, majibu)</li>
                <li className="leading-relaxed">Maelezo ya eneo (unapotumia vipengele vinavyotegemea eneo)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Jinsi Tunavyotumia Maelezo Yako
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunatumia maelezo yaliyokusanywa kwa:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kutoa, kudumisha na kuboresha huduma zetu</li>
                <li className="leading-relaxed">Kusindika muamala na kutuma maelezo muhimu</li>
                <li className="leading-relaxed">Kutuma arifa za kiufundi, sasisho na ujumbe wa usimamizi</li>
                <li className="leading-relaxed">Kujibu maoni na maswali yako</li>
                <li className="leading-relaxed">Kufanya uzoefu wako wa kibinafsi na kutoa maudhui muhimu</li>
                <li className="leading-relaxed">Kugundua, kuchunguza na kuzuia shughuli za udanganyifu</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kushiriki Maelezo
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Hatuziuza, kukodisha au kushiriki maelezo yako ya kibinafsi na wahusika wa tatu, isipokuwa:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kwa idhini yako ya wazi</li>
                <li className="leading-relaxed">Kutimiza majukumu ya kisheria</li>
                <li className="leading-relaxed">Kulinda haki na usalama wetu</li>
                <li className="leading-relaxed">Na watoa huduma ambao wanatusaidia kuendesha jukwaa letu</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Usalama wa Data
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunatumia hatua za usalama za kiufundi na za kikazi zinazofaa kulinda maelezo yako ya kibinafsi kutoka kwa upatikanaji usioruhusiwa, mabadiliko, ufichuo au uharibifu.
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Haki Zako
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Una haki ya:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kupata maelezo yako ya kibinafsi</li>
                <li className="leading-relaxed">Kusahihisha maelezo yasiyo sahihi</li>
                <li className="leading-relaxed">Kuomba kufutwa kwa maelezo yako</li>
                <li className="leading-relaxed">Kupinga usindikaji wa maelezo yako</li>
                <li className="leading-relaxed">Uhamishaji wa data</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Cookies na Teknolojia Zinazofanana
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunatumia cookies na teknolojia zinazofanana kuboresha uzoefu wako, kuchambua matumizi ya tovuti na kufanya maudhui ya kibinafsi. Unaweza kudhibiti matumizi ya cookies kupitia mipangilio ya kivinjari chako.
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Wasiliana Nasi
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Ikiwa una maswali kuhusu Sera hii ya Faragha, tafadhali wasiliana nasi:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Barua pepe: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
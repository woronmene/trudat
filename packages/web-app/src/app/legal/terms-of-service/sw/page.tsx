'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceSW() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            Masharti ya Huduma
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kukubaliana na Masharti
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Kwa kufikia au kutumia TruDat, unakubaliana kufuata Masharti haya ya Huduma na sheria na kanuni zote zinazotumika. Ikiwa haukubaliani na masharti yoyote kati ya haya, umekatazwa kutumia au kufikia tovuti hii.
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Leseni ya Matumizi
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Ruhusa inatolewa kutumia TruDat kwa muda kwa madhumuni ya kibinafsi, yasiyo ya kibiashara. Hii ni kutoa leseni, si uhamishaji wa umiliki, na chini ya leseni hii hauwezi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kubadilisha au kunakili nyenzo</li>
                <li className="leading-relaxed">Kutumia nyenzo kwa madhumuni ya kibiashara</li>
                <li className="leading-relaxed">Kujaribu kufungua au kurekebisha programu kwenye TruDat</li>
                <li className="leading-relaxed">Kuondoa hakimiliki au arifa zingine za umiliki kutoka kwenye nyenzo</li>
                <li className="leading-relaxed">Kuhamisha nyenzo kwa mtu mwingine au "kioo" kwenye seva nyingine</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Majukumu ya Mtumiaji
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Kama mtumiaji wa TruDat, unakubaliana:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kutoa maelezo sahihi na kamili</li>
                <li className="leading-relaxed">Kudumisha usalama wa akaunti yako</li>
                <li className="leading-relaxed">Kutotumia huduma kwa madhumuni ya kisheria</li>
                <li className="leading-relaxed">Kutokuingilia kazi sahihi ya huduma</li>
                <li className="leading-relaxed">Kutojaribu kupata upatikanaji usioruhusiwa kwa sehemu za huduma</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Miongozo ya Maudhui
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Una jukumu la maudhui yote unayoweka kwenye TruDat. Maudhui hayapaswi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kukiuka sheria au kanuni</li>
                <li className="leading-relaxed">Kukiuka haki za mali ya akili</li>
                <li className="leading-relaxed">Kujumuisha hotuba ya chuki au maudhui ya ubaguzi</li>
                <li className="leading-relaxed">Kujumuisha maelezo ya kibinafsi ya wengine</li>
                <li className="leading-relaxed">Kuwa spam au matangazo ya kibiashara</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Kukomeshwa
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunaweza kukomesha au kusimamisha upatikanaji wako wa TruDat mara moja bila taarifa ya awali au majukumu kwa sababu yoyote, ikiwa ni pamoja na lakini si tu ikiwa unakiuka masharti.
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Mabadiliko ya Masharti
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                Tunahifadhi haki ya kubadilisha masharti haya wakati wowote. Tutawaarifu watumiaji kuhusu mabadiliko muhimu kwa kuweka Masharti mapya ya Huduma kwenye ukurasa huu.
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Mahitaji ya Kupiga Kura ya Simu
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Kupiga kura kunapatikana peke yake kupitia programu ya simu ya TruDat. Mahitaji yafuatayo lazima yatimizwe kushiriki katika uchaguzi:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">Kupiga kura kunapatikana tu kupitia programu rasmi ya simu ya TruDat</li>
                <li className="leading-relaxed">Huduma za eneo lazima ziwezeshwe kwenye kifaa chako cha simu</li>
                <li className="leading-relaxed">Huduma za eneo zinahitajika kwa uchambuzi wa kijiografia</li>
                <li className="leading-relaxed">Upatikanaji wa kivinjari wa mtandao umewekwa kikomo kwa kuona matokeo ya uchaguzi</li>
                <li className="leading-relaxed">Kura bila data ya eneo zitaataliwa</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                Wasiliana Nasi
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                Ikiwa una maswali kuhusu Masharti haya ya Huduma, tafadhali wasiliana nasi:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  Barua pepe: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
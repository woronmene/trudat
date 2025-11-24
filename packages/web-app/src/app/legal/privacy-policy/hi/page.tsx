'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function PrivacyPolicyHI() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            गोपनीयता नीति
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                परिचय
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat में, हम आपकी गोपनीयता को गंभीरता से लेते हैं। यह गोपनीयता नीति बताती है कि हम आपकी जानकारी को कैसे एकत्र, उपयोग, प्रकट और सुरक्षित करते हैं जब आप हमारे प्लेटफॉर्म का उपयोग करते हैं।
              </p>
            </section>

            {/* Information We Collect Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                जानकारी जो हम एकत्र करते हैं
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                हम वह जानकारी एकत्र करते हैं जो आप हमें सीधे प्रदान करते हैं, जैसे जब आप खाता बनाते हैं, सर्वेक्षण में भाग लेते हैं या हमसे संपर्क करते हैं। इसमें शामिल हो सकता है:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">संपर्क जानकारी (नाम, ईमेल पता, फोन नंबर)</li>
                <li className="leading-relaxed">खाता जानकारी (उपयोगकर्ता नाम, पासवर्ड)</li>
                <li className="leading-relaxed">सामग्री जो आप बनाते हैं (सर्वेक्षण, टिप्पणियां, प्रतिक्रियाएं)</li>
                <li className="leading-relaxed">स्थान जानकारी (स्थान-आधारित सुविधाओं का उपयोग करते समय)</li>
              </ul>
            </section>

            {/* How We Use Your Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                हम आपकी जानकारी का उपयोग कैसे करते हैं
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                हम एकत्र की गई जानकारी का उपयोग करते हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">हमारी सेवाओं को प्रदान, बनाए रखने और सुधारने के लिए</li>
                <li className="leading-relaxed">लेन-देन को संसाधित करने और प्रासंगिक जानकारी भेजने के लिए</li>
                <li className="leading-relaxed">तकनीकी सूचनाएं, अपडेट और प्रशासनिक संदेश भेजने के लिए</li>
                <li className="leading-relaxed">आपकी टिप्पणियों और प्रश्नों का जवाब देने के लिए</li>
                <li className="leading-relaxed">आपके अनुभव को व्यक्तिगत बनाने और प्रासंगिक सामग्री प्रदान करने के लिए</li>
                <li className="leading-relaxed">धोखाधड़ी की गतिविधियों का पता लगाने, जांच करने और रोकने के लिए</li>
              </ul>
            </section>

            {/* Sharing Information Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                जानकारी साझा करना
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                हम आपकी व्यक्तिगत जानकारी को तृतीय पक्षों के साथ बेचते, किराए पर नहीं देते या साझा नहीं करते, सिवाय:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">आपकी स्पष्ट सहमति के साथ</li>
                <li className="leading-relaxed">कानूनी दायित्वों को पूरा करने के लिए</li>
                <li className="leading-relaxed">हमारे अधिकारों और सुरक्षा की रक्षा के लिए</li>
                <li className="leading-relaxed">सेवा प्रदाताओं के साथ जो हमारे प्लेटफॉर्म को संचालित करने में मदद करते हैं</li>
              </ul>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                डेटा सुरक्षा
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                हम आपकी व्यक्तिगत जानकारी को अनधिकृत पहुंच, परिवर्तन, प्रकटीकरण या विनाश से बचाने के लिए उचित तकनीकी और संगठनात्मक सुरक्षा उपाय लागू करते हैं।
              </p>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                आपके अधिकार
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                आपको निम्नलिखित अधिकार हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">अपनी व्यक्तिगत जानकारी तक पहुंच</li>
                <li className="leading-relaxed">गलत जानकारी को सुधारना</li>
                <li className="leading-relaxed">अपनी जानकारी को हटाने का अनुरोध</li>
                <li className="leading-relaxed">अपनी जानकारी के प्रसंस्करण का विरोध</li>
                <li className="leading-relaxed">डेटा पोर्टेबिलिटी</li>
              </ul>
            </section>

            {/* Cookies Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                कुकीज़ और समान तकनीकें
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                हम आपके अनुभव को बेहतर बनाने, वेबसाइट के उपयोग का विश्लेषण करने और सामग्री को व्यक्तिगत बनाने के लिए कुकीज़ और समान तकनीकों का उपयोग करते हैं। आप अपने ब्राउज़र की सेटिंग्स के माध्यम से कुकीज़ के उपयोग को नियंत्रित कर सकते हैं।
              </p>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                हमसे संपर्क करें
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                यदि आपके पास इस गोपनीयता नीति के बारे में कोई प्रश्न हैं, तो कृपया हमसे संपर्क करें:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  ईमेल: privacy@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

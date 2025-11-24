'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function TermsOfServiceHI() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            सेवा की शर्तें
          </h1>
          
          <div className="space-y-8">
            {/* Agreement to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                शर्तों से सहमति
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat तक पहुंचने या उसका उपयोग करके, आप इन सेवा की शर्तों और सभी लागू कानूनों और विनियमों का पालन करने के लिए सहमत होते हैं। यदि आप इनमें से किसी भी शर्त से सहमत नहीं हैं, तो आपको इस वेबसाइट का उपयोग करने या उस तक पहुंचने से मना किया जाता है।
              </p>
            </section>

            {/* Use License Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                उपयोग लाइसेंस
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                व्यक्तिगत, गैर-वाणिज्यिक उद्देश्यों के लिए TruDat का अस्थायी उपयोग करने की अनुमति दी जाती है। यह एक लाइसेंस का प्रदान है, स्वामित्व का हस्तांतरण नहीं, और इस लाइसेंस के तहत आप नहीं कर सकते:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">सामग्री को संशोधित या कॉपी करना</li>
                <li className="leading-relaxed">वाणिज्यिक उद्देश्यों के लिए सामग्री का उपयोग करना</li>
                <li className="leading-relaxed">TruDat पर सॉफ्टवेयर को डीकंपाइल या रिवर्स इंजीनियर करने का प्रयास करना</li>
                <li className="leading-relaxed">सामग्री से कॉपीराइट या अन्य स्वामित्व नोटिस हटाना</li>
                <li className="leading-relaxed">सामग्री को किसी अन्य व्यक्ति को स्थानांतरित करना या किसी अन्य सर्वर पर "मिरर" करना</li>
              </ul>
            </section>

            {/* User Responsibilities Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                उपयोगकर्ता की जिम्मेदारियां
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat के उपयोगकर्ता के रूप में, आप सहमत होते हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">सटीक और पूर्ण जानकारी प्रदान करना</li>
                <li className="leading-relaxed">अपने खाते की सुरक्षा बनाए रखना</li>
                <li className="leading-relaxed">अवैध उद्देश्यों के लिए सेवा का उपयोग न करना</li>
                <li className="leading-relaxed">सेवा के उचित कामकाज में हस्तक्षेप न करना</li>
                <li className="leading-relaxed">सेवा के कुछ हिस्सों तक अनधिकृत पहुंच प्राप्त करने का प्रयास न करना</li>
              </ul>
            </section>

            {/* Content Guidelines Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                सामग्री दिशानिर्देश
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                आप TruDat पर पोस्ट करने वाली सभी सामग्री के लिए जिम्मेदार हैं। सामग्री नहीं होनी चाहिए:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">कानूनों या विनियमों का उल्लंघन</li>
                <li className="leading-relaxed">बौद्धिक संपदा अधिकारों का उल्लंघन</li>
                <li className="leading-relaxed">नफरत भाषण या भेदभावपूर्ण सामग्री शामिल करना</li>
                <li className="leading-relaxed">दूसरों की व्यक्तिगत जानकारी शामिल करना</li>
                <li className="leading-relaxed">स्पैम या वाणिज्यिक विज्ञापन</li>
              </ul>
            </section>

            {/* Termination Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                समाप्ति
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                हम किसी भी कारण से TruDat तक आपकी पहुंच को तुरंत समाप्त या निलंबित कर सकते हैं, पूर्व सूचना या दायित्व के बिना, जिसमें शर्तों के उल्लंघन शामिल है लेकिन इस तक सीमित नहीं है।
              </p>
            </section>

            {/* Changes to Terms Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                शर्तों में परिवर्तन
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                हम किसी भी समय इन शर्तों को संशोधित करने का अधिकार सुरक्षित रखते हैं। हम महत्वपूर्ण परिवर्तनों के बारे में इस पेज पर नई सेवा की शर्तें पोस्ट करके उपयोगकर्ताओं को सूचित करेंगे।
              </p>
            </section>

            {/* Mobile Voting Requirements Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                मोबाइल वोटिंग आवश्यकताएं
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                वोटिंग केवल TruDat मोबाइल ऐप के माध्यम से उपलब्ध है। सर्वेक्षणों में भाग लेने के लिए निम्नलिखित आवश्यकताओं को पूरा करना होगा:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">वोटिंग केवल आधिकारिक TruDat मोबाइल ऐप के माध्यम से उपलब्ध है</li>
                <li className="leading-relaxed">आपके मोबाइल डिवाइस पर लोकेशन सेवाएं सक्षम होनी चाहिए</li>
                <li className="leading-relaxed">भौगोलिक विश्लेषण के लिए लोकेशन सेवाएं आवश्यक हैं</li>
                <li className="leading-relaxed">वेब ब्राउज़र एक्सेस सर्वेक्षण परिणामों को देखने तक सीमित है</li>
                <li className="leading-relaxed">लोकेशन डेटा के बिना वोट अस्वीकार कर दिए जाएंगे</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                हमसे संपर्क करें
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                यदि आपके पास इन सेवा की शर्तों के बारे में कोई प्रश्न हैं, तो कृपया हमसे संपर्क करें:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  ईमेल: legal@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

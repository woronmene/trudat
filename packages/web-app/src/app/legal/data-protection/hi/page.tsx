'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export default function DataProtectionHI() {
  const { colors } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        <div className="prose prose-invert max-w-none">
          <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>
            डेटा संरक्षण
          </h1>
          
          <div className="space-y-8">
            {/* Introduction Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                परिचय
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                TruDat में, हम आपके व्यक्तिगत डेटा की रक्षा करने और आपकी गोपनीयता सुनिश्चित करने के लिए प्रतिबद्ध हैं। यह डेटा संरक्षण नीति बताती है कि हम आपकी जानकारी को कैसे एकत्र, उपयोग और सुरक्षित करते हैं।
              </p>
            </section>

            {/* Data Collection Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                डेटा संग्रह
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                हम अपनी सेवाओं को बेहतर बनाने के लिए विभिन्न प्रकार के डेटा एकत्र करते हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">व्यक्तिगत डेटा (नाम, ईमेल, फोन नंबर)</li>
                <li className="leading-relaxed">स्थान डेटा (स्थान-आधारित सुविधाओं का उपयोग करते समय)</li>
                <li className="leading-relaxed">उपयोग डेटा (आप हमारे प्लेटफॉर्म का उपयोग कैसे करते हैं)</li>
                <li className="leading-relaxed">सर्वेक्षण डेटा (सर्वेक्षण जो आप बनाते हैं और भाग लेते हैं)</li>
              </ul>
            </section>

            {/* Data Processing Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                डेटा प्रसंस्करण
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                हम आपके डेटा को निम्नलिखित उद्देश्यों के लिए संसाधित करते हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">हमारी मुख्य सेवाएं प्रदान करना</li>
                <li className="leading-relaxed">उपयोगकर्ता अनुभव में सुधार</li>
                <li className="leading-relaxed">सूचनाएं और अपडेट भेजना</li>
                <li className="leading-relaxed">कानूनी दायित्वों का पालन</li>
                <li className="leading-relaxed">धोखाधड़ी और दुरुपयोग को रोकना</li>
              </ul>
            </section>

            {/* Data Retention Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                डेटा प्रतिधारण
              </h2>
              <p className="leading-relaxed" style={{ color: colors.text.secondary }}>
                हम आपके डेटा को केवल उस समय तक रखते हैं जब तक कि हमारी सेवाएं प्रदान करने या कानूनी दायित्वों का पालन करने के लिए आवश्यक हो। आप किसी भी समय अपने डेटा को हटाने का अनुरोध कर सकते हैं।
              </p>
            </section>

            {/* Data Security Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                डेटा सुरक्षा
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                हम आपके डेटा की रक्षा के लिए मजबूत सुरक्षा उपाय लागू करते हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">सभी डेटा के लिए एंड-टू-एंड एन्क्रिप्शन</li>
                <li className="leading-relaxed">GDPR और CCPA का अनुपालन</li>
                <li className="leading-relaxed">बहु-स्तरीय सुरक्षा उपाय</li>
                <li className="leading-relaxed">नियमित सुरक्षा ऑडिट</li>
              </ul>
            </section>

            {/* Your Rights Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                आपके अधिकार
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                आपके डेटा के संबंध में आपके पास निम्नलिखित अधिकार हैं:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: colors.text.secondary }}>
                <li className="leading-relaxed">अपने व्यक्तिगत डेटा तक पहुंच</li>
                <li className="leading-relaxed">गलत डेटा को सुधारना</li>
                <li className="leading-relaxed">अपने डेटा को हटाने का अनुरोध</li>
                <li className="leading-relaxed">अपने डेटा के प्रसंस्करण का विरोध</li>
                <li className="leading-relaxed">डेटा पोर्टेबिलिटी</li>
                <li className="leading-relaxed">सहमति वापस लेना</li>
              </ul>
            </section>

            {/* Contact Us Section */}
            <section className="p-6 rounded-lg shadow" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border, borderWidth: '1px' }}>
              <h2 className="text-2xl font-bold mb-4 pb-2" style={{ color: colors.text.primary, borderBottomColor: colors.ui.border, borderBottomWidth: '1px' }}>
                हमसे संपर्क करें
              </h2>
              <p className="mb-4 leading-relaxed" style={{ color: colors.text.secondary }}>
                यदि आपके पास डेटा संरक्षण के बारे में कोई प्रश्न हैं, तो कृपया हमसे संपर्क करें:
              </p>
              <div className="rounded-md p-4 inline-block" style={{ backgroundColor: colors.background.tertiary }}>
                <p className="font-semibold" style={{ color: colors.brand.primary }}>
                  ईमेल: data@trudat.com
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

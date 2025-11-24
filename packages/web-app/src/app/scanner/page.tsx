'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import QRScanner from '@/components/QRScanner';
import { FiCode, FiArrowLeft } from 'react-icons/fi';

export default function ScannerPage() {
  const [showScanner, setShowScanner] = useState(false);
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#121212] text-white">
      {showScanner ? (
        <QRScanner onClose={() => setShowScanner(false)} />
      ) : (
        <div className="p-6">
          <div className="flex items-center mb-8">
            <button 
              onClick={() => router.back()}
              className="p-2 rounded-full bg-[#2A2A2A] mr-4"
            >
              <FiArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-2xl font-bold">Scan QR Code</h1>
          </div>
          
          <div className="bg-[#1F1F1F] rounded-lg p-6 mb-6">
            <div className="flex items-center justify-center mb-6">
              <div className="w-24 h-24 bg-[#2A2A2A] rounded-lg flex items-center justify-center">
                <FiCode className="w-12 h-12 text-gray-400" />
              </div>
            </div>
            
            <h2 className="text-xl font-medium text-center mb-2">Scan to Vote</h2>
            <p className="text-gray-400 text-center mb-6">
              Scan a QR code from a poll on the TruDat website to quickly access and vote on that poll.
            </p>
            
            <button
              onClick={() => setShowScanner(true)}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg font-medium flex items-center justify-center"
            >
              <FiCode className="mr-2" />
              Open Scanner
            </button>
          </div>
          
          <div className="bg-[#1F1F1F] rounded-lg p-6">
            <h3 className="text-lg font-medium mb-4">How it works</h3>
            <ol className="space-y-4 text-gray-300">
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center mr-3">1</span>
                <span>Find a poll on the TruDat website that you want to vote on</span>
              </li>
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center mr-3">2</span>
                <span>Click the "Scan to Vote" button next to the poll</span>
              </li>
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center mr-3">3</span>
                <span>Scan the QR code with your mobile device</span>
              </li>
              <li className="flex">
                <span className="flex-shrink-0 w-6 h-6 bg-indigo-600 rounded-full flex items-center justify-center mr-3">4</span>
                <span>The poll will open in the app, and you can vote immediately</span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
} 
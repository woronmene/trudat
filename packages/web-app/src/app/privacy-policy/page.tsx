'use client';

import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';
import { FiHome } from 'react-icons/fi';

export default function PrivacyPolicyPage() {
  const { theme } = useTheme();

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#1A1A1A' }}>
      <header className="fixed top-0 left-0 right-0 bg-[#2A2A2A]/95 backdrop-blur-sm border-b border-[#3A3A3A] shadow-lg z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-3xl md:text-4xl font-bold py-2 group">
                <span className="text-white group-hover:text-blue-400 transition-colors">tru</span>
                <span className="text-[#9BB3BF] group-hover:text-blue-300 transition-colors">dat</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link 
                href="/" 
                className="flex items-center justify-center w-10 h-10 rounded-full bg-[#3A3A3A] text-white hover:bg-[#4A4A4A] transition-colors"
                title="Home"
              >
                <FiHome className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pt-24">
        {/* Rest of the content remains unchanged */}
        {/* ... */}
      </main>
    </div>
  );
} 
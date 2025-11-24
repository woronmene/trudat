'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { FiHome, FiLogIn, FiSearch } from 'react-icons/fi';
import { useRouter } from 'next/navigation';
import Footer from '@/components/Footer';

export default function PublicLayout({ children }: { children: any }) {
  const { data: session } = useSession();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const router = useRouter();

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Update URL with search query
  useEffect(() => {
    if (debouncedSearchQuery) {
      router.push(`/public-polls?q=${encodeURIComponent(debouncedSearchQuery)}`);
    } else {
      router.push('/public-polls');
    }
  }, [debouncedSearchQuery, router]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Navigation Bar */}
      <nav className="bg-[#2A2A2A] border-b border-[#3A3A3A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <span className="text-3xl md:text-4xl font-bold py-2">
                  <span className="text-white">tru</span>
                  <span className="text-[#9BB3BF]">dat</span>
                </span>
              </Link>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link 
                href="/"
                className="text-gray-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium flex items-center"
              >
                <FiHome className="mr-2" />
                Home
              </Link>
              
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search polls..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#3A3A3A] text-white pl-10 pr-4 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#9BB3BF] w-64"
                />
                <FiSearch className="absolute left-3 top-2.5 text-gray-400" />
              </div>
              
              {session ? (
                <Link
                  href="/web-dashboard"
                  className="flex items-center space-x-2 text-white hover:text-[#9BB3BF] transition-colors"
                >
                  <FiLogIn className="w-5 h-5" />
                  <span>Dashboard</span>
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-2 text-white hover:text-[#9BB3BF] transition-colors"
                >
                  <FiLogIn className="w-5 h-5" />
                  <span>Login</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      
      <Footer />
    </div>
  );
} 
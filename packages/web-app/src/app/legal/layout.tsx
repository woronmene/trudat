'use client';

import React from 'react';
import Link from 'next/link';
import { FiHome, FiLogIn } from 'react-icons/fi';
import { useSession } from 'next-auth/react';

export default function LegalLayout({ children }: { children: any }) {
  const { data: session } = useSession();

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      {/* Main Content */}
      <main className="flex-grow">
        {children}
      </main>
    </div>
  );
} 
import React from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { FiHome, FiLogIn } from 'react-icons/fi';
import { Button } from '@/components/ui/button';

export function PollDetailHeader() {
  const { data: session } = useSession();

  return (
    <header className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-900 border-b z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/" className="text-primary hover:text-primary/90">
            <FiHome className="w-6 h-6" />
          </Link>
        </div>

        <div className="flex items-center space-x-4">
          {session ? (
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
          ) : (
            <Link href="/login">
              <Button>
                <FiLogIn className="mr-2" />
                Login
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
} 
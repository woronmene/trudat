'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';

export default function SignInPage() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    // If user is already authenticated, redirect to dashboard
    if (session?.user) {
      router.replace('/dashboard');
      return;
    }
    
    // If session is loaded and user is not authenticated, redirect to login
    if (status === 'unauthenticated') {
      router.replace('/login');
      return;
    }
  }, [session, status, router]);

  // Show loading while checking session
  return (
    <div className="fixed inset-0 flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
    </div>
  );
}

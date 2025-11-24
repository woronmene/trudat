'use client';

import { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import VerifyClient from './VerifyClient';

export default function VerifyPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    // Only redirect if not authenticated
    if (status === 'unauthenticated') {
      router.replace('/login');
      return;
    }

    // Only redirect to dashboard if both email and phone are verified
    if (session?.user?.emailVerified && 
        session?.user?.phoneVerified) { // Check if both are truthy (not null/undefined)
      router.push('/dashboard');
      return null;
    }
  }, [status, session, router]);

  // Show loading state only during initial session check
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
      </div>
    );
  }

  // Don't render anything if not authenticated
  if (!session) {
    return null;
  }

  // If either email or phone is not verified, show the verification form
  if (!session.user?.emailVerified || !session.user?.phoneVerified) {
    return <VerifyClient session={session} />;
  }

  return null;
} 
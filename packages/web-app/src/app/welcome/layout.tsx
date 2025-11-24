'use client';

import { useSearchParams } from 'next/navigation';
import PhoneVerificationPrompt from '@/components/PhoneVerificationPrompt';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const showPhoneVerification = searchParams?.get('showPhoneVerification') === 'true';

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="flex-grow">
        {children}
      </div>
      {showPhoneVerification && <PhoneVerificationPrompt />}
    </div>
  );
} 
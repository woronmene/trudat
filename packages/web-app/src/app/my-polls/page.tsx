'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MyPollsPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to manage-polls page
    router.replace('/manage-polls');
  }, [router]);

  return (
    <div className="min-h-screen bg-[#1A1C23] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-white">Redirecting to Manage Polls...</p>
      </div>
    </div>
  );
} 
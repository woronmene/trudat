import React from 'react';
import { MarketplaceComponent } from '@/components/marketplace/MarketplaceComponent';
import { isMarketplaceEnabled } from '@/lib/server-feature-flags';
import { MarketplaceDisabledPage } from '@/components/marketplace/MarketplaceDisabledPage';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

interface MarketplacePageProps {
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function MarketplacePage({ searchParams }: MarketplacePageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/api/auth/signin');
  }
  // Check feature flag server-side - no client-side fetch needed
  const isEnabled = await isMarketplaceEnabled();

  if (isEnabled) {
    return <MarketplaceComponent />;
  }

  return <MarketplaceDisabledPage />;
}
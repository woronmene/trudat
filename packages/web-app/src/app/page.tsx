import React from 'react';
import { getHomepageContent, getEnabledLanguages } from '@/lib/server-data';
import HomePageClient from './HomePageClient';

export default async function HomePage() {
  // Fetch data server-side to prevent hydration issues
  const [homepageContent, enabledLanguages] = await Promise.all([
    getHomepageContent('English'), // Default to English for SSR
    getEnabledLanguages()
  ]);

  return (
    <HomePageClient 
      initialHomepageContent={homepageContent}
      initialEnabledLanguages={enabledLanguages}
    />
  );
} 
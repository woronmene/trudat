'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTheme } from '@/contexts/ThemeContext';

interface DiscussionAdProps {
  position: 'top' | 'bottom';
  category?: string | null;
  className?: string;
}

interface Ad {
  id: string;
  imageUrl: string;
  linkUrl: string;
  title: string;
  impressions: number;
  clicks: number;
  maxImpressions?: number;
  maxClicks?: number;
  expiresAt?: Date;
}

export default function DiscussionAd({ position, category, className }: DiscussionAdProps) {
  const { colors } = useTheme();
  const [ad, setAd] = useState<Ad | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAd();
  }, [position, category]);

  const fetchAd = async () => {
    try {
      const response = await fetch(`/api/ads/discussion?position=${position}&category=${category || ''}`);
      const data = await response.json();
      setAd(data.ad);
    } catch (error) {
      console.error('Error fetching ad:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClick = async () => {
    if (!ad) return;

    try {
      await fetch('/api/ads/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: ad.id, type: 'click' }),
      });
    } catch (error) {
      console.error('Error tracking click:', error);
    }
  };

  const handleImpression = async () => {
    if (!ad) return;

    try {
      await fetch('/api/ads/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: ad.id, type: 'impression' }),
      });
    } catch (error) {
      console.error('Error tracking impression:', error);
    }
  };

  if (isLoading) {
    return (
      <div className={`rounded-lg animate-pulse ${className}`} style={{ height: '300px', backgroundColor: colors.background.tertiary }} />
    );
  }

  if (!ad) {
    return (
      <div className={className}>
        <Link 
          href="https://trudat.ai" 
          target="_blank" 
          rel="noopener noreferrer"
          className="block relative w-full"
          style={{ height: '300px' }}
        >
          <Image
            src="/ads/banner-1.jpg"
            alt="TruDat Banner"
            fill
            className="object-cover rounded-lg"
          />
        </Link>
      </div>
    );
  }

  return (
    <div className={className}>
      <Link 
        href={ad.linkUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        onClick={handleClick}
        className="block relative w-full"
        style={{ height: '300px' }}
      >
        <Image
          src={ad.imageUrl}
          alt={ad.title}
          fill
          className="object-cover rounded-lg"
          onLoad={handleImpression}
        />
      </Link>
    </div>
  );
} 
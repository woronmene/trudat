'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

interface BannerAd {
  id: string;
  title: string;
  imageUrl: string;
  targetUrl: string | null;
  adType: 'platform' | 'paid';
  priority: number;
}

const ROTATION_INTERVAL = parseInt(process.env.NEXT_PUBLIC_BANNER_ROTATION_INTERVAL || '30000'); // 30 seconds

export default function RotatingBanner() {
  const { data: session } = useSession();
  const [banners, setBanners] = useState<BannerAd[]>([]);
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [rotationMode, setRotationMode] = useState<'sequential' | 'random' | 'weighted'>('weighted');

  useEffect(() => {
    fetchActiveBanners();
    fetchRotationSettings();
  }, []);

  const fetchRotationSettings = async () => {
    try {
      const response = await fetch('/api/banner-settings');
      if (response.ok) {
        const data = await response.json();
        setRotationMode(data.rotationMode);
      }
    } catch (error) {
      console.error('Error fetching rotation settings:', error);
      // Keep default weighted mode
    }
  };

  const getFallbackBanners = () => [
    {
      id: 'platform-1',
      title: 'TruDat Platform Banner 1',
      imageUrl: '/ads/banner-1.jpg',
      targetUrl: 'https://trudat.ai',
      adType: 'platform' as const,
      priority: 10
    },
    {
      id: 'platform-2',
      title: 'TruDat Platform Banner 2',
      imageUrl: '/ads/banner-2.jpg',
      targetUrl: 'https://trudat.ai',
      adType: 'platform' as const,
      priority: 9
    },
    {
      id: 'platform-3',
      title: 'TruDat Platform Banner 3',
      imageUrl: '/ads/banner-3.jpg',
      targetUrl: 'https://trudat.ai',
      adType: 'platform' as const,
      priority: 8
    },
    {
      id: 'platform-4',
      title: 'TruDat Platform Banner 4',
      imageUrl: '/ads/banner-4.jpg',
      targetUrl: 'https://trudat.ai',
      adType: 'platform' as const,
      priority: 7
    }
  ];

  const fetchActiveBanners = async () => {
    try {
      const userLevel = session?.user?.userLevel || 'bronze';
      const response = await fetch(`/api/ads/active?userLevel=${userLevel}`);
      if (response.ok) {
        const data = await response.json();
        // If no ads returned, use fallback banners
        if (data.ads && data.ads.length > 0) {
          setBanners(data.ads);
        } else {
          setBanners(getFallbackBanners());
        }
      } else {
        // Fallback to platform banners if API fails
        setBanners(getFallbackBanners());
      }
    } catch (error) {
      console.error('Error fetching banner ads:', error);
      // Fallback to platform banners
      setBanners(getFallbackBanners());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (banners.length === 0) return;

    const interval = setInterval(() => {
      setCurrentBannerIndex((prevIndex) => {
        switch (rotationMode) {
          case 'random':
            return getRandomBannerIndex(banners.length);
          case 'weighted':
            return getWeightedBannerIndex(banners);
          case 'sequential':
          default:
            return prevIndex === banners.length - 1 ? 0 : prevIndex + 1;
        }
      });
    }, ROTATION_INTERVAL);

    return () => clearInterval(interval);
  }, [banners.length, rotationMode]);

  // Get random banner index
  const getRandomBannerIndex = (bannerCount: number): number => {
    return Math.floor(Math.random() * bannerCount);
  };

  // Get weighted banner index based on priority
  const getWeightedBannerIndex = (banners: BannerAd[]): number => {
    if (banners.length === 0) return 0;
    
    // Create weighted array based on priority
    const weightedArray: number[] = [];
    banners.forEach((banner, index) => {
      const weight = banner.priority || 1;
      // Add the index multiple times based on weight
      for (let i = 0; i < weight; i++) {
        weightedArray.push(index);
      }
    });
    
    // Return random index from weighted array
    const randomIndex = Math.floor(Math.random() * weightedArray.length);
    return weightedArray[randomIndex];
  };

  const handleBannerClick = async (bannerId: string) => {
    try {
      await fetch('/api/ads/track-click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: bannerId })
      });
    } catch (error) {
      console.error('Error tracking banner click:', error);
    }
  };

  const handleBannerImpression = async (bannerId: string) => {
    try {
      await fetch('/api/ads/track-impression', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: bannerId })
      });
    } catch (error) {
      console.error('Error tracking banner impression:', error);
    }
  };

  if (loading) {
    return (
      <div className="rounded-lg p-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-[728/90] rounded overflow-hidden bg-gray-700 animate-pulse" />
        </div>
      </div>
    );
  }

  if (banners.length === 0) {
    return (
      <div className="rounded-lg p-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="aspect-[728/90] rounded overflow-hidden bg-gray-700 animate-pulse" />
        </div>
      </div>
    );
  }

  const currentBanner = banners[currentBannerIndex];

  return (
    <div className="rounded-lg p-4 text-center">
      <div className="max-w-4xl mx-auto">
        <div className="aspect-[728/90] rounded overflow-hidden">
          {currentBanner.targetUrl ? (
            <Link 
              href={currentBanner.targetUrl}
              target="_blank" 
              rel="noopener noreferrer"
              className="block relative w-full h-full"
              onClick={() => handleBannerClick(currentBanner.id)}
              onMouseEnter={() => handleBannerImpression(currentBanner.id)}
            >
              <Image
                src={currentBanner.imageUrl}
                alt={currentBanner.title}
                fill
                className="object-cover"
              />
            </Link>
          ) : (
            <div 
              className="block relative w-full h-full cursor-default"
              onMouseEnter={() => handleBannerImpression(currentBanner.id)}
            >
              <Image
                src={currentBanner.imageUrl}
                alt={currentBanner.title}
                fill
                className="object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 
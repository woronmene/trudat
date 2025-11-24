import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Linking,
  Dimensions,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { API_URL } from '@/config';

interface BannerAd {
  id: string;
  title: string;
  imageUrl: string;
  targetUrl: string | null;
  adType: 'platform' | 'paid';
  priority: number;
}

const ROTATION_INTERVAL = 30000; // 30 seconds
const { width } = Dimensions.get('window');

export default function RotatingBanner() {
  const { colors } = useTheme();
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
      const response = await fetch(`${API_URL}/api/banner-settings`);
      if (response.ok) {
        const data = await response.json();
        setRotationMode(data.rotationMode);
      }
    } catch (error) {
      console.error('Error fetching rotation settings:', error);
      // Keep default weighted mode
    }
  };

  const fetchActiveBanners = async () => {
    try {
      const userLevel = session?.user?.userLevel || 'bronze';
      console.log('Mobile: Fetching banners for user level:', userLevel);
      const response = await fetch(`${API_URL}/api/ads/active?userLevel=${userLevel}`);
      console.log('Mobile: Banner API response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('Mobile: Banner API data:', data);
        setBanners(data.ads);
      } else {
        console.log('Mobile: Banner API failed, using fallback banners');
        // Fallback to platform banners if API fails
        const baseUrl = API_URL.replace('/api', '');
        setBanners([
          {
            id: 'platform-1',
            title: 'TruDat Platform Banner 1',
            imageUrl: `${baseUrl}/ads/banner-1.jpg`,
            targetUrl: 'https://trudat.ai',
            adType: 'platform',
            priority: 10
          },
          {
            id: 'platform-2',
            title: 'TruDat Platform Banner 2',
            imageUrl: `${baseUrl}/ads/banner-2.jpg`,
            targetUrl: 'https://trudat.ai',
            adType: 'platform',
            priority: 9
          },
          {
            id: 'platform-3',
            title: 'TruDat Platform Banner 3',
            imageUrl: `${baseUrl}/ads/banner-3.jpg`,
            targetUrl: 'https://trudat.ai',
            adType: 'platform',
            priority: 8
          },
          {
            id: 'platform-4',
            title: 'TruDat Platform Banner 4',
            imageUrl: `${baseUrl}/ads/banner-4.jpg`,
            targetUrl: 'https://trudat.ai',
            adType: 'platform',
            priority: 7
          }
        ]);
      }
    } catch (error) {
      console.error('Mobile: Error fetching banner ads:', error);
      console.log('Mobile: Using fallback banners due to error');
      // Fallback to platform banners
      const baseUrl = API_URL.replace('/api', '');
      setBanners([
        {
          id: 'platform-1',
          title: 'TruDat Platform Banner 1',
          imageUrl: `${baseUrl}/ads/banner-1.jpg`,
          targetUrl: 'https://trudat.ai',
          adType: 'platform',
          priority: 10
        },
        {
          id: 'platform-2',
          title: 'TruDat Platform Banner 2',
          imageUrl: `${baseUrl}/ads/banner-2.jpg`,
          targetUrl: 'https://trudat.ai',
          adType: 'platform',
          priority: 9
        },
        {
          id: 'platform-3',
          title: 'TruDat Platform Banner 3',
          imageUrl: `${baseUrl}/ads/banner-3.jpg`,
          targetUrl: 'https://trudat.ai',
          adType: 'platform',
          priority: 8
        },
        {
          id: 'platform-4',
          title: 'TruDat Platform Banner 4',
          imageUrl: `${baseUrl}/ads/banner-4.jpg`,
          targetUrl: 'https://trudat.ai',
          adType: 'platform',
          priority: 7
        }
      ]);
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
      await fetch(`${API_URL}/api/ads/track-click`, {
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
      await fetch(`${API_URL}/api/ads/track-impression`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adId: bannerId })
      });
    } catch (error) {
      console.error('Error tracking banner impression:', error);
    }
  };

  const handleBannerPress = async (banner: BannerAd) => {
    try {
      await handleBannerClick(banner.id);
      if (banner.targetUrl) {
        await Linking.openURL(banner.targetUrl);
      }
    } catch (error) {
      console.error('Error handling banner press:', error);
    }
  };

  if (loading) {
    console.log('Mobile: Banner loading...');
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer} />
      </View>
    );
  }

  if (banners.length === 0) {
    console.log('Mobile: No banners available');
    return null;
  }

  console.log('Mobile: Rendering banner, count:', banners.length, 'current index:', currentBannerIndex);

  const currentBanner = banners[currentBannerIndex];

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.bannerContainer}
        onPress={() => handleBannerPress(currentBanner)}
        onPressIn={() => handleBannerImpression(currentBanner.id)}
        activeOpacity={0.8}
      >
        <Image
          source={{ uri: currentBanner.imageUrl }}
          style={styles.bannerImage}
          resizeMode="cover"
        />
        <View style={styles.bannerOverlay}>
          <Text style={styles.bannerTitle}>
            {currentBanner.title}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  loadingContainer: {
    height: 120,
    borderRadius: 12,
    backgroundColor: '#e0e0e0',
  },
  bannerContainer: {
    position: 'relative',
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 12,
  },
  bannerTitle: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    color: '#ffffff',
  },
});

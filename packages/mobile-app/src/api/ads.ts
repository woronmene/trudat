import { API_URL } from '../config';
import type { Ad } from '../types/ads';

export async function getAds(): Promise<Ad[]> {
  const response = await fetch(`${API_URL}/api/ads`);
  if (!response.ok) {
    throw new Error('Failed to fetch ads');
  }
  return response.json();
}

export async function getActiveBanners(userLevel: string = 'bronze'): Promise<Ad[]> {
  const response = await fetch(`${API_URL}/api/ads/active?userLevel=${userLevel}`);
  if (!response.ok) {
    throw new Error('Failed to fetch active banners');
  }
  const data = await response.json();
  return data.ads || [];
}

export async function getAdById(id: string): Promise<Ad> {
  const response = await fetch(`${API_URL}/api/ads/${id}`);
  if (!response.ok) {
    throw new Error('Failed to fetch ad');
  }
  return response.json();
}

export async function recordAdImpression(adId: string, impressionType: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/ads/${adId}/impression`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ impressionType }),
  });
  if (!response.ok) {
    throw new Error('Failed to record ad impression');
  }
}

export async function recordAdClick(adId: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/ads/${adId}/click`, {
    method: 'POST',
  });
  if (!response.ok) {
    throw new Error('Failed to record ad click');
  }
} 
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import PaymentForm from '@/components/ads/PaymentForm';
import Link from 'next/link';

type Pricing = {
  currency: string;
  cpm: { homepage: number; search: number; testimonials: number };
};

type UserAd = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  linkUrl: string;
  status: string;
  paymentStatus: string;
  amount: number;
  currency: string;
  impressions: number;
  clicks: number;
  ctr: number;
  startDate: string;
  endDate: string | null;
  createdAt: string;
  placements: string[];
};

type UserAdLimits = {
  maxAds: number;
  maxActiveAds: number;
  currentAds: number;
  currentActiveAds: number;
  userLevel: string;
  canCreateMore: boolean;
  canActivateMore: boolean;
};

const placements = [
  { key: 'homepage', labelKey: 'ads.purchase.placementHomepage' },
  { key: 'search', labelKey: 'ads.purchase.placementSearch' },
  { key: 'testimonials', labelKey: 'ads.purchase.placementTestimonials' },
];

const USER_LEVEL_LIMITS = {
  BRONZE: { maxAds: 1, maxActiveAds: 1 },
  SILVER: { maxAds: 3, maxActiveAds: 2 },
  GOLD: { maxAds: 5, maxActiveAds: 3 },
  PLATINUM: { maxAds: 10, maxActiveAds: 5 },
};

export default function AdManagementPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'create' | 'manage'>('create');
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [userAds, setUserAds] = useState<UserAd[]>([]);
  const [adLimits, setAdLimits] = useState<UserAdLimits | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Create ad form state
  const [selectedPlacements, setSelectedPlacements] = useState<string[]>(['homepage']);
  const [impressions, setImpressions] = useState<number>(10000);
  const [title, setTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [createdAdId, setCreatedAdId] = useState<string | null>(null);
  const imgProbe = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!session?.user) return; // Don't load data if not authenticated
    
    const loadPricing = async () => {
      try {
        const res = await fetch('/api/ads/pricing');
        if (res.ok) {
          const data = await res.json();
          setPricing(data);
        } else {
          console.error('Failed to fetch pricing:', res.status);
        }
      } catch (e) {
        console.error('Failed to fetch pricing', e);
      }
    };
    const loadMine = async () => {
      try {
        const res = await fetch('/api/ads/my');
        if (res.ok) {
          const data = await res.json();
          setUserAds(data.ads || []);
        } else {
          console.error('Failed to fetch user ads:', res.status);
        }
      } catch (e) {
        console.error('Failed to fetch user ads', e);
      } finally {
        setLoading(false);
      }
    };
    const loadLimits = async () => {
      try {
        const res = await fetch('/api/ads/limits');
        if (res.ok) {
          const data = await res.json();
          setAdLimits(data);
        } else {
          console.error('Failed to fetch ad limits:', res.status);
        }
      } catch (e) {
        console.error('Failed to fetch ad limits', e);
      }
    };
    loadPricing();
    loadMine();
    loadLimits();
  }, [session]);

  useEffect(() => {
    if (!session?.user) {
      router.push('/login');
    }
  }, [session, router]);

  const estimatedCost = useMemo(() => {
    if (!pricing) return 0;
    const units = impressions / 1000; // CPM
    const sumCpm = selectedPlacements.reduce((sum, p) => sum + (pricing.cpm as any)[p], 0);
    return Math.max(0, Math.round(units * sumCpm * 100) / 100);
  }, [pricing, impressions, selectedPlacements]);

  const handleFile = (f: File | null) => {
    setError(null);
    setFile(f);
    if (!f) return;
    // Client-side validate 728x90 aspect (allow small tolerance)
    const img = new Image();
    img.onload = () => {
      const w = img.width;
      const h = img.height;
      const ratio = w / h;
      const target = 728 / 90;
      const within = Math.abs(ratio - target) <= 0.1; // ~10% tolerance
      if (!within) {
        setError(t('ads.purchase.bannerDimensionError'));
      }
    };
    img.src = URL.createObjectURL(f);
    imgProbe.current = img as any;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    if (!file) {
      setError(t('ads.purchase.pleaseChooseBanner'));
      return;
    }
    if (linkUrl && !/^https?:\/\//i.test(linkUrl)) {
      setError(t('ads.purchase.invalidLinkUrl'));
      return;
    }
    if (impressions < 1000) {
      setError(t('ads.purchase.minimumImpressions'));
      return;
    }
    if (selectedPlacements.length === 0) {
      setError(t('ads.purchase.selectPlacement'));
      return;
    }
    
    // Check user ad limits
    if (adLimits) {
      if (!adLimits.canCreateMore) {
        setError(`You have reached your ad limit (${adLimits.maxAds} ads). Upgrade your account to create more ads.`);
        return;
      }
    }

    try {
      setSubmitting(true);
      const form = new FormData();
      form.append('title', title || 'User Banner');
      form.append('linkUrl', linkUrl);
      form.append('impressions', String(impressions));
      selectedPlacements.forEach(p => form.append('placements', p));
      form.append('file', file);

      const res = await fetch('/api/ads/submit', { method: 'POST', body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Submission failed');
      
      // Show payment form instead of success message
      setCreatedAdId(data.id);
      setShowPayment(true);
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPayment(false);
    setSuccess('Payment successful! Your ad has been submitted for review. You will be notified when approved.');
    // Refresh user ads to show the new ad
    if (session?.user) {
      fetchUserAds();
    }
  };

  const handlePaymentError = (error: string) => {
    setError(`Payment failed: ${error}`);
  };

  const handlePaymentCancel = () => {
    setShowPayment(false);
    setCreatedAdId(null);
    setError('Payment cancelled. Your ad has been created but requires payment to be reviewed.');
  };

  return (
    <div className="page-container py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Back to Dashboard Link */}
        <div className="mb-4">
          <Link 
            href="/dashboard"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            ← {t('navigation.backToDashboard')}
          </Link>
        </div>
        
        <h1 className="text-2xl font-bold mb-4" style={{ color: colors.text.primary }}>{t('dashboard.advertise.title')}</h1>
        <p className="mb-6" style={{ color: colors.text.secondary }}>
          {t('ads.purchase.intro')}
        </p>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            className="px-3 py-1.5 rounded-md text-sm"
            style={{ backgroundColor: activeTab === 'create' ? colors.brand.primary : colors.background.secondary, color: activeTab === 'create' ? colors.text.inverse : colors.text.primary, border: `1px solid ${colors.ui.border}` }}
            onClick={() => setActiveTab('create')}
          >
            {t('ads.purchase.createTab')}
          </button>
          <button
            className="px-3 py-1.5 rounded-md text-sm"
            style={{ backgroundColor: activeTab === 'manage' ? colors.brand.primary : colors.background.secondary, color: activeTab === 'manage' ? colors.text.inverse : colors.text.primary, border: `1px solid ${colors.ui.border}` }}
            onClick={() => setActiveTab('manage')}
          >
            {t('ads.purchase.manageTab')}
          </button>
        </div>

        {activeTab === 'create' && pricing && (
          <div className="rounded-lg p-4 mb-6" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <div className="text-sm" style={{ color: colors.text.secondary }}>{t('ads.purchase.homepageCpm')}</div>
                <div className="font-semibold" style={{ color: colors.text.primary }}>{pricing.currency} {pricing.cpm.homepage.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm" style={{ color: colors.text.secondary }}>{t('ads.purchase.searchCpm')}</div>
                <div className="font-semibold" style={{ color: colors.text.primary }}>{pricing.currency} {pricing.cpm.search.toFixed(2)}</div>
              </div>
              <div>
                <div className="text-sm" style={{ color: colors.text.secondary }}>{t('ads.purchase.testimonialsCpm')}</div>
                <div className="font-semibold" style={{ color: colors.text.primary }}>{pricing.currency} {pricing.cpm.testimonials.toFixed(2)}</div>
              </div>
            </div>
            {adLimits && (
              <div className="mt-3 pt-3 border-t" style={{ borderColor: colors.ui.border }}>
                <div className="text-sm" style={{ color: colors.text.secondary }}>
                  {t('ads.purchase.adLimits', { currentAds: adLimits.currentAds, maxAds: adLimits.maxAds, currentActive: adLimits.currentActiveAds, maxActive: adLimits.maxActiveAds, level: adLimits.userLevel })}
                </div>
                {!adLimits.canCreateMore && (
                  <div className="text-xs mt-1" style={{ color: '#B00020' }}>
                    {t('ads.purchase.reachedLimit')}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === 'create' && (
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1" style={{ color: colors.text.secondary }}>{t('ads.purchase.titleLabel')}</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md px-3 py-2 border"
              style={{ backgroundColor: colors.background.secondary, color: colors.text.primary, borderColor: colors.ui.border }}
              placeholder={t('ads.purchase.titlePlaceholder')}
            />
          </div>

          <div>
            <label className="block text-sm mb-1" style={{ color: colors.text.secondary }}>{t('ads.purchase.linkLabel')}</label>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              className="w-full rounded-md px-3 py-2 border"
              style={{ backgroundColor: colors.background.secondary, color: colors.text.primary, borderColor: colors.ui.border }}
              placeholder={t('ads.purchase.linkPlaceholder')}
            />
            <div className="text-xs mt-1" style={{ color: colors.text.secondary }}>
              {t('ads.purchase.linkHelp')}
            </div>
          </div>

          <div>
            <label className="block text-sm mb-2" style={{ color: colors.text.secondary }}>{t('ads.purchase.placements')}</label>
            <div className="flex flex-wrap gap-3">
              {placements.map(p => {
                const checked = selectedPlacements.includes(p.key);
                return (
                  <label key={p.key} className="inline-flex items-center gap-2 cursor-pointer select-none">
                    {/* Keep native checkbox for accessibility, hide visually */}
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setSelectedPlacements(prev => e.target.checked ? [...prev, p.key] : prev.filter(x => x !== p.key));
                      }}
                      className="sr-only"
                    />
                    {/* Custom visual checkbox with clear checked state */}
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center justify-center"
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: 4,
                        border: `2px solid ${colors.text.primary}`,
                        backgroundColor: checked ? colors.brand.primary : colors.background.primary,
                        boxShadow: `0 0 0 2px ${colors.background.secondary}`
                      }}
                    >
                      {checked && (
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                          <path d="M20 6L9 17L4 12" stroke={colors.text.inverse} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </span>
                    <span style={{ color: colors.text.primary }}>{t(p.labelKey)}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1" style={{ color: colors.text.secondary }}>{t('ads.purchase.impressions')}</label>
            <input
              type="number"
              min={1000}
              step={1000}
              value={impressions}
              onChange={(e) => setImpressions(parseInt(e.target.value || '0', 10))}
              className="w-full rounded-md px-3 py-2 border"
              style={{ backgroundColor: colors.background.secondary, color: colors.text.primary, borderColor: colors.ui.border }}
            />
            <div className="text-sm mt-1" style={{ color: colors.text.secondary }}>
              {t('ads.purchase.estimatedCost')}: <span className="font-semibold" style={{ color: colors.text.primary }}>
                {pricing ? `${pricing.currency} ${estimatedCost.toFixed(2)}` : '-'}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1" style={{ color: colors.text.secondary }}>{t('ads.purchase.bannerLabel')}</label>
            <div className="relative">
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={(e) => handleFile(e.target.files?.[0] || null)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                id="banner-upload"
              />
              <label
                htmlFor="banner-upload"
                className="flex items-center justify-between w-full px-4 py-3 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md"
                style={{ 
                  backgroundColor: colors.brand.primary + '10', 
                  color: colors.text.primary, 
                  borderColor: colors.brand.primary,
                  borderStyle: 'dashed'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.brand.primary + '20';
                  e.currentTarget.style.borderColor = colors.brand.primary + 'CC';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.brand.primary + '10';
                  e.currentTarget.style.borderColor = colors.brand.primary;
                }}
              >
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span className="font-medium">{file ? file.name : t('ads.purchase.chooseFile')}</span>
                </div>
                <span className="text-sm font-medium" style={{ color: colors.brand.primary }}>
                  {!file && t('ads.purchase.noFileChosen')}
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div className="rounded-md p-3" style={{ backgroundColor: '#B0002015', color: '#B00020' }}>{t(error)}</div>
          )}
          {success && (
            <div className="rounded-md p-3" style={{ backgroundColor: '#1B5E2015', color: '#1B5E20' }}>{t(success)}</div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-md font-semibold"
              style={{ backgroundColor: colors.brand.primary, color: colors.background.primary }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.brand.primary + 'CC'; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.backgroundColor = colors.brand.primary; }}
            >
              {submitting ? t('ads.purchase.creating') : t('ads.purchase.createAndPay')}
            </button>
          </div>
        </form>
        )}

        {showPayment && createdAdId && pricing && (
          <div className="mt-6">
            <PaymentForm
              adId={createdAdId}
              amount={estimatedCost}
              currency={pricing.currency}
              onPaymentSuccess={handlePaymentSuccess}
              onPaymentError={handlePaymentError}
              onCancel={handlePaymentCancel}
            />
          </div>
        )}

        {activeTab === 'manage' && (
          <div className="rounded-lg p-4" style={{ backgroundColor: colors.background.secondary, border: `1px solid ${colors.ui.border}` }}>
            <div className="text-sm mb-2" style={{ color: colors.text.secondary }}>{t('ads.purchase.yourCampaigns')}</div>
            <div className="space-y-3">
              {userAds.length === 0 && (
                <div className="text-sm" style={{ color: colors.text.secondary }}>{t('ads.purchase.noAdsYet')}</div>
              )}
              {userAds.map(ad => (
                <div key={ad.id} className="rounded-md p-3" style={{ backgroundColor: colors.background.tertiary, border: `1px solid ${colors.ui.border}` }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold" style={{ color: colors.text.primary }}>{ad.title}</div>
                      <div className="text-xs" style={{ color: colors.text.secondary }}>{ad.placements.join(', ')} • {ad.status} • {ad.paymentStatus}</div>
                    </div>
                    <div className="text-sm" style={{ color: colors.text.primary }}>{ad.currency} {ad.amount.toFixed(2)}</div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2 text-sm">
                    <div style={{ color: colors.text.secondary }}>{t('ads.purchase.impressions')}: <span style={{ color: colors.text.primary }}>{ad.impressions}</span></div>
                    <div style={{ color: colors.text.secondary }}>{t('ads.purchase.clicks')}: <span style={{ color: colors.text.primary }}>{ad.clicks}</span></div>
                    <div style={{ color: colors.text.secondary }}>{t('ads.purchase.ctr')}: <span style={{ color: colors.text.primary }}>{(ad.ctr * 100).toFixed(2)}%</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}



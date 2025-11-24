'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, Eye, DollarSign, Clock, User, Tag } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';

export default function ListingDetailsPage() {
  const { colors, currentTheme } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const params = useParams();
  const searchParams = useSearchParams();
  const listingId = params.id as string;
  
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        // Use timestamp from URL params if available, otherwise use current time
        const timestamp = searchParams.get('ts') || Date.now();
        const response = await fetch(`/api/marketplace/listing/${listingId}?ts=${timestamp}`, { cache: 'no-store' });
        if (response.ok) {
          const data = await response.json();
          const listingData = (data && typeof data === 'object' && 'listing' in data) ? (data as any).listing : data;
          setListing(listingData);
        } else {
          // Fallback to plural endpoint (auth-protected) if the public one fails
          const alt = await fetch(`/api/marketplace/listings/${listingId}?ts=${timestamp}`, { cache: 'no-store' });
          if (alt.ok) {
            const altData = await alt.json();
            const listingData = (altData && typeof altData === 'object' && 'listing' in altData) ? (altData as any).listing : altData;
            setListing(listingData);
          } else {
            let errorBody: any = null;
            try { errorBody = await alt.json(); } catch {
              try { errorBody = await alt.text(); } catch { errorBody = null; }
            }
            console.error('Failed to fetch listing', { status: alt.status, error: errorBody });
          }
        }
      } catch (error) {
        console.error('Error fetching listing:', error);
      } finally {
        setLoading(false);
      }
    };

    if (listingId) {
      fetchListing();
    }
  }, [listingId, searchParams]);

  // Prevent theme flash by not rendering until mounted
  if (!mounted) {
    return (
      <div className="min-h-screen" style={{ backgroundColor: colors.background.primary }}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container p-8" style={{ backgroundColor: colors.background.primary }}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page-container p-8" style={{ backgroundColor: colors.background.primary }}>
        <div className="max-w-4xl mx-auto">
          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardContent className="p-8 text-center">
              <h2 style={{ color: colors.text.primary }}>{t('marketplace.listingNotFound')}</h2>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const isOwner = session?.user?.id === listing.sellerId;

  return (
    <div className="page-container p-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-4xl mx-auto">
        {/* Back to Marketplace Link */}
        <div className="mb-6">
          <Link 
            href="/marketplace"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            {mounted && <ArrowLeft className="w-4 h-4 mr-2" />}
            {t('navigation.backToMarketplace')}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle style={{ color: colors.text.primary }} className="text-2xl">
                      {listing.poll?.title || 'Unknown Poll'}
                    </CardTitle>
                    <CardDescription style={{ color: colors.text.secondary }} className="mt-2">
                      {listing.poll?.description || ''}
                    </CardDescription>
                  </div>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold"
                          style={{ 
                            backgroundColor: listing.status === 'active' ? colors.success + '20' : colors.warning + '20',
                            color: currentTheme === 'dark' ? '#ffffff' : (listing.status === 'active' ? colors.success : '#1f2937'), // White in dark theme
                            border: `1px solid ${currentTheme === 'dark' ? '#ffffff' : (listing.status === 'active' ? colors.success : '#1f2937')}`, // White border in dark theme
                            boxShadow: `0 0 0 1px ${currentTheme === 'dark' ? '#ffffff' : (listing.status === 'active' ? colors.success : '#1f2937')}`
                          }}
                        >
                          {listing.status}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          {listing.status === 'active' ? t('marketplace.tooltip.active') : 
                           listing.status === 'ended' ? t('marketplace.tooltip.ended') :
                           listing.status === 'expired' ? t('marketplace.tooltip.expired') :
                           listing.status === 'sold' ? t('marketplace.tooltip.sold') : listing.status}
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Listing Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4" style={{ color: colors.text.secondary }} />
                    <span style={{ color: colors.text.secondary }}>{t('marketplace.listingType')}:</span>
                    <span style={{ color: colors.text.primary }} className="capitalize">
                      {listing.listingType === 'bidding' ? t('marketplace.listingType.bidding') : t('marketplace.listingType.direct')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" style={{ color: colors.text.secondary }} />
                    <span style={{ color: colors.text.secondary }}>{t('marketplace.endDate')}:</span>
                    <span style={{ color: colors.text.primary }}>
                      {new Date(listing.endDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Price Information */}
                <div className="p-4 rounded-lg space-y-2" style={{ backgroundColor: colors.background.tertiary }}>
                  {listing.listingType === 'bidding' ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span style={{ color: colors.text.secondary }}>{t('marketplace.minimumBid')}:</span>
                        <span style={{ color: colors.text.primary }} className="font-semibold">${(Array.isArray(listing.bids) && listing.bids.length ? listing.bids[0].bidAmount : (listing.minimumOffer || 0)) + 10}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span style={{ color: colors.text.secondary }}>{t('marketplace.currentBid')}:</span>
                        <span style={{ color: colors.text.primary }} className="text-xl font-bold">
                          ${Array.isArray(listing.bids) && listing.bids.length ? (listing.bids[0].bidAmount) : (listing.minimumOffer || 0)}
                        </span>
                      </div>
                      {/* Highest bidder intentionally hidden to protect bidder anonymity */}

                      {/* Current user bidder status (only shown when there are bids) */}
                      {Array.isArray(listing.bids) && listing.bids.length > 0 && session?.user?.id && (
                        <div className="mt-1">
                          {listing.bids[0]?.bidder?.id === session.user.id ? (
                            <span className="text-sm font-medium" style={{ color: colors.text.primary }}>
                              {t('marketplace.bidderStatus.highest')}
                            </span>
                          ) : (
                            <span className="text-sm" style={{ color: colors.text.secondary }}>
                              {t('marketplace.bidderStatus.notHighest')}
                            </span>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span style={{ color: colors.text.secondary }}>{t('marketplace.currentPrice')}:</span>
                      <span style={{ color: colors.text.primary }} className="text-xl font-bold">${listing.fixedPrice || 0}</span>
                    </div>
                  )}
                </div>

                {/* Description */}
                {listing.description && (
                  <div>
                    <h3 style={{ color: colors.text.primary }} className="font-semibold mb-2">
                      {t('marketplace.description')}
                    </h3>
                    <p style={{ color: colors.text.secondary }}>{listing.description}</p>
                  </div>
                )}

                {/* Action Buttons */}
                {!isOwner && (listing.status === 'active' || listing.status === 'awaiting_payment') && (
                  <div className="flex gap-4">
                    {listing.listingType === 'bidding' ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              onClick={() => window.location.href = `/marketplace/listing/${listingId}/bid`}
                              style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                              className="flex-1 flex items-center justify-center"
                            >
                              <span>Bid $</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{t('marketplace.bidNow')}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              onClick={() => window.location.href = `/marketplace/listing/${listingId}/buy`}
                              style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                              className="flex-1 flex items-center justify-center"
                            >
                              <DollarSign className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{t('marketplace.buyNow')}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )}
                    {listing.status === 'awaiting_payment' && (
                      <Button
                        onClick={async () => {
                          try {
                            const payRes = await fetch(`/api/marketplace/transactions/${listing.pendingTransactionId || ''}/pay`, { method: 'POST' });
                            if (payRes.ok) {
                              const data = await payRes.json();
                              window.location.href = `/payments/checkout?pi=${data.paymentIntentId}`;
                            }
                          } catch (e) {
                            console.error(e);
                          }
                        }}
                        style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                        className="flex-1"
                      >
                        {t('marketplace.completePayment') || 'Complete Payment'}
                      </Button>
                    )}
                  </div>
                )}

                {isOwner && (
                  <div className="flex gap-4">
                    <Button
                      variant="outline"
                      onClick={() => window.location.href = `/marketplace/listing/${listingId}/edit`}
                      style={{ 
                        backgroundColor: colors.background.tertiary,
                        color: colors.text.primary,
                        borderColor: colors.ui.border
                      }}
                      className="flex-1"
                    >
                      {t('marketplace.editListing')}
                    </Button>
                    {listing.listingType === 'bidding' && listing.status === 'active' && Array.isArray(listing.bids) && listing.bids.length > 0 && (
                      <Button
                        onClick={async () => {
                          try {
                            const topBidId = listing.bids[0].id;
                            const res = await fetch(`/api/marketplace/bids/${topBidId}/accept`, { method: 'POST' });
                            if (res.ok) {
                              window.location.reload();
                            } else {
                              const e = await res.json();
                              console.error('Accept bid failed', e);
                            }
                          } catch (e) {
                            console.error(e);
                          }
                        }}
                        style={{ backgroundColor: colors.success, color: colors.text.inverse }}
                        className="flex-1"
                      >
                        {t('marketplace.confirm') || 'Accept Top Bid'}
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Seller card removed to enforce platform anonymity policy */}

            {/* Poll Stats */}
            <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
              <CardHeader>
                <CardTitle style={{ color: colors.text.primary }} className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  {t('marketplace.pollStats')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span style={{ color: colors.text.secondary }}>{t('marketplace.votes')}:</span>
                  <span style={{ color: colors.text.primary }}>{listing.poll?.voteCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: colors.text.secondary }}>{t('marketplace.comments')}:</span>
                  <span style={{ color: colors.text.primary }}>{listing.poll?.commentCount || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: colors.text.secondary }}>{t('marketplace.bids')}:</span>
                  <span style={{ color: colors.text.primary }}>{listing._count?.bids || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

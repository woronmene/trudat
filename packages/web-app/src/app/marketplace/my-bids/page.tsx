'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, DollarSign, Clock, Eye, TrendingUp, AlertCircle } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Bid {
  id: string;
  bidAmount: number;
  createdAt: string;
  status: string;
  isWinner?: boolean;
  isLeadingBid?: boolean;
  currentHighestBid?: number;
  biddingStatus?: 'active' | 'ended';
  listingStatus?: string;
  listingType?: string;
  endDate?: string;
  biddingEndDate?: string;
  listing: {
    id: string;
    poll: {
      id: string;
      title: string;
      description: string;
    };
    listingType: 'bidding' | 'direct_purchase';
    minimumBid?: number;
    fixedPrice?: number;
    endDate: string;
    status: string;
  };
}

export default function MyBidsPage() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session, status } = useSession();
  const [bids, setBids] = useState<Bid[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchMyBids();
    } else if (status === 'unauthenticated') {
      window.location.href = '/api/auth/signin';
    }
  }, [status]);

  const fetchMyBids = async () => {
    try {
      const response = await fetch(`/api/marketplace/my-bids?ts=${Date.now()}`, { cache: 'no-store', credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setBids(data.bids || []);
      } else {
        toast.error(t('common.error.failedToLoadBids'));
      }
    } catch (error) {
      console.error('Error fetching bids:', error);
      toast.error(t('common.error.failedToLoadBids'));
    } finally {
      setLoading(false);
    }
  };

  const formatTimeLeft = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h left`;
    return `${hours}h left`;
  };

  const getBidStatusColor = (bid: Bid) => {
    if (bid.isWinner) return colors.success;
    if (bid.isLeadingBid) return colors.success;
    if (bid.biddingStatus === 'ended') return colors.text.tertiary;
    return colors.text.secondary;
  };

  const getBidStatusText = (bid: Bid) => {
    if (bid.isWinner) return 'Winner';
    if (bid.isLeadingBid) return 'Leading Bid';
    if (bid.biddingStatus === 'ended') return 'Ended';
    return 'Active';
  };

  if (loading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            Loading your bids...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link 
            href="/marketplace"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('navigation.backToMarketplace')}
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text.primary }}>
            My Bids
          </h1>
          <p style={{ color: colors.text.secondary }}>
            Track your bids and their current status
          </p>
        </div>

        {/* Bids List */}
        {bids.length === 0 ? (
          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardContent className="text-center py-12">
              <TrendingUp className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>
                No Bids Yet
              </h3>
              <p style={{ color: colors.text.secondary }} className="mb-6">
                You haven't placed any bids yet. Start bidding on polls in the marketplace!
              </p>
              <Link href="/marketplace">
                <Button style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                  Browse Marketplace
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {bids.map((bid) => (
              <Card key={bid.id} style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1" style={{ color: colors.text.primary }}>
                        {bid.listing?.poll?.title || 'Unknown Poll'}
                      </h3>
                      <p className="text-sm mb-2" style={{ color: colors.text.secondary }}>
                        {bid.listing?.poll?.description || 'No description available'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ 
                                backgroundColor: bid.listing.listingType === 'bidding' ? colors.warning : colors.success
                              }}
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{bid.listing.listingType === 'bidding' ? t('marketplace.listingType.bidding') : t('marketplace.listingType.direct')}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      {bid.isWinner && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge variant="default" style={{ backgroundColor: (colors as any).success + '20', color: (colors as any).success }}>
                                Winner
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>{t('marketplace.winner')}</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>Your Bid</p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          ${bid.bidAmount}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.highestBid')}</p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          ${bid.highestBidAmount ?? 0}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>Time Left</p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          {formatTimeLeft(bid.listing.endDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>Status</p>
                        <p className="font-semibold" style={{ color: getBidStatusColor(bid.status) }}>
                          {getBidStatusText(bid.status)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm" style={{ color: colors.text.tertiary }}>
                      Bid placed on {new Date(bid.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => window.location.href = `/marketplace/listing/${bid.listing.id}`}
                              style={{ 
                                backgroundColor: colors.background.tertiary,
                                color: colors.text.primary,
                                borderColor: colors.ui.border
                              }}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>View Listing</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, DollarSign, Clock, User, AlertCircle } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

interface MarketplaceListing {
  id: string;
  poll: {
    id: string;
    title: string;
    description: string;
    voteCount: number;
    commentCount: number;
    createdAt: string;
    imageUrl?: string;
    isAnonymous: boolean;
  };
  seller: {
    id: string;
    username: string;
    userLevel: string;
  };
  listingType: 'bidding' | 'direct_purchase';
  minimumBid?: number;
  fixedPrice?: number;
  startDate: string;
  endDate: string;
  status: string;
  description?: string;
  createdAt: string;
  bids: Array<{
    id: string;
    bidAmount: number;
    bidder: {
      id: string;
      username: string;
      userLevel: string;
    };
    createdAt: string;
    status: string;
  }>;
  _count: {
    bids: number;
  };
}

export default function BidPage() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const listingId = params.id as string;

  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    if (listingId) {
      fetchListing();
    }
  }, [listingId]);

  // Redirect if user is the owner of the listing
  useEffect(() => {
    if (listing && session?.user?.id && listing.seller.id === session.user.id) {
      toast.error(t('common.error.cannotBidOnOwnListing'));
      router.push(`/marketplace/listing/${listingId}`);
    }
  }, [listing, session, listingId, router]);

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/marketplace/listing/${listingId}`);
      if (response.ok) {
        const data = await response.json();
        setListing(data);
        // Initialize bid to (currentBid + 10)
        const curr = (Array.isArray(data.bids) && data.bids.length)
          ? Math.max(...data.bids.map((b: any) => b.bidAmount))
          : (data.minimumOffer || 0);
        const initMin = Number(curr) + 10;
        setBidAmount(initMin.toString());
      } else {
        toast.error(t('marketplace.error.failedToLoadListing'));
        router.push('/marketplace');
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
      toast.error(t('marketplace.error.failedToLoadListing'));
      router.push('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing || !session) return;


    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error(t('marketplace.bid.invalidAmount'));
      return;
    }

    const currentBid = (listing.bids && listing.bids.length)
      ? Math.max(...listing.bids.map(b => b.bidAmount))
      : (listing.minimumOffer || 0);
    const requiredMin = currentBid + 10;
    if (amount < requiredMin) {
      toast.error(t('marketplace.bid.mustBeAtLeast', { min: `$${requiredMin}` }));
      return;
    }
    setShowConfirm(true);
  };

  const placeBid = async () => {
    if (!listing || !session) return;
    const amount = parseFloat(bidAmount);
    setSubmitting(true);
    try {
      const response = await fetch(`/api/marketplace/bids`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: listing.id,
          amount: amount,
        }),
      });

      if (response.ok) {
        toast.success(t('marketplace.bid.success'));
        // Force revalidation by adding a timestamp param to bypass cache
        router.push(`/marketplace/listing/${listingId}?ts=${Date.now()}`);
      } else {
        const error = await response.json();
        toast.error(error.error || t('marketplace.bid.failure'));
      }
    } catch (error) {
      console.error('Error placing bid:', error);
      toast.error(t('marketplace.bid.failure'));
    } finally {
      setSubmitting(false);
      setShowConfirm(false);
    }
  };

  const getCurrentHighestBid = () => {
    if (!listing) return 0;
    const base = listing.minimumOffer || 0;
    if (!listing.bids || !listing.bids.length) return base;
    return Math.max(base, ...listing.bids.map(bid => bid.bidAmount));
  };

  const formatTimeLeft = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return t('marketplace.expired');
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };

  if (loading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            {t('loading')}
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="page-container p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            {t('marketplace.listingNotFound')}
          </div>
        </div>
      </div>
    );
  }

  if (listing.listingType !== 'bidding') {
    router.push(`/marketplace/listing/${listingId}`);
    return null;
  }

  if (listing.status !== 'active') {
    return (
      <div className="page-container p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            {t('marketplace.listingNotActive')}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-8">
      <div className="max-w-2xl mx-auto">
        {/* Back Button */}
        <div className="mb-6">
          <Link 
            href={`/marketplace/listing/${listingId}`}
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t('navigation.backToListing')}
          </Link>
        </div>

        <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
          <CardHeader>
            <CardTitle style={{ color: colors.text.primary }}>
              {t('marketplace.placeBid')}
            </CardTitle>
            <CardDescription style={{ color: colors.text.secondary }}>
              {listing.poll.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Listing Info */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
              <div className="flex justify-between items-center mb-2">
                <span style={{ color: colors.text.secondary }}>{t('marketplace.currentBid')}:</span>
                <span style={{ color: colors.text.primary }} className="text-xl font-bold">
                  ${getCurrentHighestBid()}
                </span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span style={{ color: colors.text.secondary }}>{t('marketplace.minimumBid')}:</span>
                <span style={{ color: colors.text.primary }} className="font-semibold">
                  ${getCurrentHighestBid() + 10}
                </span>
              </div>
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
              {typeof (listing as any).buyNowPrice === 'number' && (listing as any).buyNowPrice > 0 && (
                <div className="flex justify-between items-center mb-2">
                  <span style={{ color: colors.text.secondary }}>{t('marketplace.buyNowPrice')}:</span>
                  <span style={{ color: colors.brand.primary }} className="font-semibold">
                    ${(listing as any).buyNowPrice}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span style={{ color: colors.text.secondary }}>{t('marketplace.timeRemaining')}:</span>
                <span style={{ color: colors.text.primary }} className="font-semibold">
                  {formatTimeLeft(listing.endDate)}
                </span>
              </div>
            </div>

            {/* Bid Form */}
            <form onSubmit={handleSubmitBid} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bidAmount" style={{ color: colors.text.primary }}>
                  {t('marketplace.yourBidAmount')}
                </Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: colors.text.tertiary }} />
                  <Input
                    id="bidAmount"
                    type="number"
                    step="0.01"
                    min={getCurrentHighestBid() + 10}
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    className="pl-10"
                    style={{ 
                      backgroundColor: colors.background.tertiary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border
                    }}
                    placeholder={t('marketplace.bid.placeholder')}
                  />
                </div>
                <p className="text-sm" style={{ color: colors.text.tertiary }}>
                  {t('marketplace.minimumBid')}: ${getCurrentHighestBid() + 10}
                </p>
              </div>


              {/* Warning */}
              <div className="flex items-start gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.warning + '20', border: `1px solid ${colors.warning}50` }}>
                <AlertCircle className="w-5 h-5 mt-0.5" style={{ color: colors.text.primary }} />
                <div>
                  <p className="text-sm font-medium" style={{ color: colors.text.primary }}>
                    {t('marketplace.important')}
                  </p>
                  <p className="text-sm" style={{ color: colors.text.secondary }}>
                    {t('marketplace.bidWarning')}
                  </p>
                </div>
              </div>

                      {/* Submit Button */}
                      <Button
                        type="submit"
                        disabled={submitting}
                        className="w-full"
                        style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                      >
                        {submitting ? t('marketplace.placingBid') : `${t('marketplace.placeBidButton')} - $${bidAmount}`}
                      </Button>
            </form>
          </CardContent>
        </Card>

        {/* Confirm Bid Dialog */}
        <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
          <DialogContent style={{ backgroundColor: colors.background.secondary }}>
            <DialogHeader>
              <DialogTitle style={{ color: colors.text.primary }}>
                {t('marketplace.placeBid')}
              </DialogTitle>
              <DialogDescription style={{ color: colors.text.primary }}>
                {t('marketplace.bid.confirmMessage', { amount: `$${parseFloat(bidAmount || '0').toFixed(2)}` })}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                className="w-full sm:w-auto"
                style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary }}
                onClick={() => setShowConfirm(false)}
                disabled={submitting}
              >
                {t('cancel')}
              </Button>
              <Button
                className="w-full sm:w-auto"
                style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                onClick={placeBid}
                disabled={submitting}
              >
                {submitting ? t('marketplace.placingBid') : t('marketplace.placeBidButton')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

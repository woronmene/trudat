'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, DollarSign, Clock, User, AlertCircle, CreditCard } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';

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

export default function BuyPage() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const params = useParams();
  const router = useRouter();
  const listingId = params.id as string;

  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'stripe' | 'paystack' | 'flutterwave'>('stripe');
  const [showConfirm, setShowConfirm] = useState(false);
  const [enabledPaymentMethods, setEnabledPaymentMethods] = useState<Record<string, boolean>>({
    stripe: true,
    paystack: true,
    flutterwave: true
  });

  useEffect(() => {
    if (listingId) {
      fetchListing();
      fetchEnabledPaymentMethods();
    }
  }, [listingId]);

  // Redirect if user is the owner of the listing
  useEffect(() => {
    if (listing && session?.user?.id && listing.seller.id === session.user.id) {
      toast.error(t('common.error.cannotBuyOwnListing'));
      router.push(`/marketplace/listing/${listingId}`);
    }
  }, [listing, session, listingId, router]);

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/marketplace/listing/${listingId}`);
      if (response.ok) {
        const data = await response.json();
        setListing(data);
      } else {
        toast.error(t('common.error.failedToLoad'));
        router.push('/marketplace');
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
      toast.error(t('common.error.failedToLoad'));
      router.push('/marketplace');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnabledPaymentMethods = async () => {
    try {
      const response = await fetch('/api/marketplace/payment-methods', {
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setEnabledPaymentMethods(data.paymentMethods);
        
        // Set default selected method to first enabled method
        const enabledMethods = Object.keys(data.paymentMethods).filter(
          method => data.paymentMethods[method]
        );
        if (enabledMethods.length > 0) {
          setSelectedMethod(enabledMethods[0] as 'stripe' | 'paystack' | 'flutterwave');
        }
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const handlePurchase = async () => {
    if (!listing || !session) return;

    setPurchasing(true);
    try {
      const response = await fetch(`/api/marketplace/purchase`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: listing.id,
          purchaseType: 'direct_purchase',
          paymentMethod: selectedMethod
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // If server returns a payment URL or clientSecret, act accordingly
        if (data.paymentUrl) {
          window.location.href = data.paymentUrl;
          return;
        }
        toast.success(t('common.success.purchaseInitiated'));
        router.push(`/marketplace/listing/${listingId}`);
      } else {
        const error = await response.json();
        toast.error(error.error || error.message || 'Failed to complete purchase');
      }
    } catch (error) {
      console.error('Error completing purchase:', error);
      toast.error(t('common.error.failedToLoad'));
    } finally {
      setPurchasing(false);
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

  if (loading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            Loading...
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
            Listing not found
          </div>
        </div>
      </div>
    );
  }

  if (listing.listingType !== 'direct_purchase') {
    router.push(`/marketplace/listing/${listingId}`);
    return null;
  }

  if (listing.status !== 'active') {
    return (
      <div className="page-container p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            This listing is no longer active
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
              Direct Purchase
            </CardTitle>
            <CardDescription style={{ color: colors.text.secondary }}>
              {listing.poll.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Invoice-like summary */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
              <div className="flex justify-between items-center mb-2">
                <span style={{ color: colors.text.secondary }}>Price:</span>
                <span style={{ color: colors.text.primary }} className="text-2xl font-bold">
                  ${listing.fixedPrice}
                </span>
              </div>
              {session?.user?.name && (
                <div className="flex justify-between items-center mb-2">
                  <span style={{ color: colors.text.secondary }}>Buyer (username):</span>
                  <span style={{ color: colors.text.primary }} className="font-semibold">
                    {session.user.name}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span style={{ color: colors.text.secondary }}>Time Left:</span>
                <span style={{ color: colors.text.primary }} className="font-semibold">
                  {formatTimeLeft(listing.endDate)}
                </span>
              </div>
            </div>

            {/* Poll Details */}
            <div className="space-y-3">
              <h3 style={{ color: colors.text.primary }} className="font-semibold">
                Poll Details
              </h3>
              <div className="p-3 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                <p style={{ color: colors.text.secondary }} className="text-sm">
                  {listing.poll.description}
                </p>
                <div className="flex justify-between items-center mt-2 text-sm">
                  <span style={{ color: colors.text.tertiary }}>
                    {listing.poll.voteCount} votes
                  </span>
                  <span style={{ color: colors.text.tertiary }}>
                    {listing.poll.commentCount} comments
                  </span>
                </div>
              </div>
            </div>

            {/* Seller Info */}
            <div className="space-y-3">
              <h3 style={{ color: colors.text.primary }} className="font-semibold">
                Seller Information
              </h3>
              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.brand.primary + '20' }}>
                  <User className="w-5 h-5" style={{ color: colors.brand.primary }} />
                </div>
                <div>
                  {listing.poll.isAnonymous ? (
                    <p style={{ color: colors.text.primary }} className="font-medium">
                      {t('marketplace.anonymousSeller')}
                    </p>
                  ) : (
                    <>
                      <p style={{ color: colors.text.primary }} className="font-medium">
                        {listing.seller?.username || 'Unknown User'}
                      </p>
                      <p style={{ color: colors.text.secondary }} className="text-sm">
                        {t('marketplace.userLevel')}: {listing.seller?.userLevel || 'Unknown'}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="flex items-start gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.warning + '20', border: `1px solid ${colors.warning}50` }}>
              <AlertCircle className="w-5 h-5 mt-0.5" style={{ color: colors.text.primary }} />
              <div>
                <p className="text-sm font-medium" style={{ color: colors.text.primary }}>
                  Important
                </p>
                <p className="text-sm" style={{ color: colors.text.secondary }}>
                  This is a direct purchase. Once confirmed, the transaction will be processed immediately and cannot be cancelled.
                </p>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-2">
              <h4 className="text-sm" style={{ color: colors.text.secondary }}>Select Payment Method</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {enabledPaymentMethods.stripe && (
                  <Button variant={selectedMethod==='stripe'? undefined: 'outline'} className="w-full" style={{ backgroundColor: selectedMethod==='stripe'? colors.brand.primary: colors.background.tertiary, color: selectedMethod==='stripe'? colors.text.inverse: colors.text.primary, borderColor: colors.ui.border }} onClick={() => setSelectedMethod('stripe')}>
                    Stripe
                  </Button>
                )}
                {enabledPaymentMethods.paystack && (
                  <Button variant={selectedMethod==='paystack'? undefined: 'outline'} className="w-full" style={{ backgroundColor: selectedMethod==='paystack'? colors.brand.primary: colors.background.tertiary, color: selectedMethod==='paystack'? colors.text.inverse: colors.text.primary, borderColor: colors.ui.border }} onClick={() => setSelectedMethod('paystack')}>
                    Paystack
                  </Button>
                )}
                {enabledPaymentMethods.flutterwave && (
                  <Button variant={selectedMethod==='flutterwave'? undefined: 'outline'} className="w-full" style={{ backgroundColor: selectedMethod==='flutterwave'? colors.brand.primary: colors.background.tertiary, color: selectedMethod==='flutterwave'? colors.text.inverse: colors.text.primary, borderColor: colors.ui.border }} onClick={() => setSelectedMethod('flutterwave')}>
                    Flutterwave
                  </Button>
                )}
              </div>
            </div>

            {/* Purchase Button */}
            <Button
              onClick={() => setShowConfirm(true)}
              disabled={purchasing}
              className="w-full flex items-center justify-center gap-2"
              style={{ backgroundColor: colors.success, color: colors.text.inverse }}
            >
              <CreditCard className="w-4 h-4" />
              {purchasing ? 'Processing...' : `Purchase for $${listing.fixedPrice}`}
            </Button>
            <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
              <DialogContent style={{ backgroundColor: colors.background.secondary }}>
                <DialogHeader>
                  <DialogTitle style={{ color: colors.text.primary }}>Confirm Purchase</DialogTitle>
                  <DialogDescription style={{ color: colors.text.primary }}>
                    You are about to pay <strong>${listing.fixedPrice}</strong> via <strong>{selectedMethod}</strong> for <strong>{listing.poll.title}</strong>.
                  </DialogDescription>
                </DialogHeader>
                <div className="text-sm space-y-1" style={{ color: colors.text.secondary }}>
                  <div className="flex justify-between"><span>Buyer:</span><span>{session?.user?.name}</span></div>
                  <div className="flex justify-between"><span>Listing ID:</span><span>{listing.id}</span></div>
                </div>
                <DialogFooter>
                  <Button variant="outline" className="w-full sm:w-auto" style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary }} onClick={() => setShowConfirm(false)} disabled={purchasing}>Cancel</Button>
                  <Button className="w-full sm:w-auto" style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }} onClick={handlePurchase} disabled={purchasing}>
                    {purchasing ? 'Processing...' : 'Confirm & Pay'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

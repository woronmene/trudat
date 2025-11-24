'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, CreditCard, User, AlertCircle, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { alertError } from '@/lib/customAlert';

interface PollListing {
  id: string;
  listingType: 'direct_purchase' | 'bidding';
  fixedPrice?: number;
  buyNowPrice?: number;
  minimumOffer?: number;
  endDate: string;
  status: 'active' | 'sold' | 'ended';
  poll: {
    id: string;
    title: string;
    description: string;
    voteCount: number;
    commentCount: number;
  };
  seller?: {
    id: string;
    username: string;
    userLevel: string;
  };
  bids: Array<{
    id: string;
    bidAmount: number;
    bidder: {
      id: string;
      username: string;
      userLevel: string;
    };
  }>;
}

export default function WinnerPayPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t } = useTranslation();
  
  const listingId = params.id as string;
  const [listing, setListing] = useState<PollListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('stripe');
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [transactionId, setTransactionId] = useState<string>('');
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

  const fetchListing = async () => {
    try {
      const response = await fetch(`/api/marketplace/listing/${listingId}?ts=${Date.now()}`, {
        cache: 'no-store',
        credentials: 'include'
      });
      
      if (response.ok) {
        const data = await response.json();
        setListing(data);
      } else {
        console.error('Failed to fetch listing');
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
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
          setSelectedPaymentMethod(enabledMethods[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const getWinningBidAmount = () => {
    if (!listing || !listing.bids || listing.bids.length === 0) return 0;
    return Math.max(...listing.bids.map(bid => bid.bidAmount));
  };

  const formatTimeLeft = (endDate: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) return t('marketplace.expired');
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (days > 0) {
      return t('marketplace.timeLeft.days', { days, hours });
    } else {
      return t('marketplace.timeLeft.hours', { hours, minutes });
    }
  };

  const handlePayment = async () => {
    if (!listing) return;
    
    setPaying(true);
    try {
      const response = await fetch('/api/marketplace/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          listingId: listing.id,
          paymentMethod: selectedPaymentMethod,
          purchaseType: 'winner_payment'
        }),
      });

      const data = await response.json();
      
      if (response.ok && data.paymentUrl) {
        setTransactionId(data.transactionId || '');
        setShowConfirmation(true);
        
        // Redirect to payment after a short delay
        setTimeout(() => {
          window.location.href = data.paymentUrl;
        }, 2000);
      } else {
        console.error('Payment failed:', data.error);
        alertError(data.error || t('marketplace.paymentFailed'));
      }
    } catch (error) {
      console.error('Error processing payment:', error);
      alertError(t('marketplace.paymentProcessingFailed'));
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-2xl mx-auto">
          <div className="text-center" style={{ color: colors.text.primary }}>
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
          <div className="text-center" style={{ color: colors.text.primary }}>
            Listing not found
          </div>
        </div>
      </div>
    );
  }

  const winningBidAmount = getWinningBidAmount();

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
              Winner Payment
            </CardTitle>
            <CardDescription style={{ color: colors.text.secondary }}>
              {listing.poll.title}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Invoice-like summary */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
              <div className="flex justify-between items-center mb-2">
                <span style={{ color: colors.text.secondary }}>Winning Bid Amount:</span>
                <span style={{ color: colors.text.primary }} className="text-2xl font-bold">
                  ${winningBidAmount}
                </span>
              </div>
              {session?.user?.name && (
                <div className="flex justify-between items-center mb-2">
                  <span style={{ color: colors.text.secondary }}>Winner (username):</span>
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

            {/* Winner Info */}
            <div className="space-y-3">
              <h3 style={{ color: colors.text.primary }} className="font-semibold">
                Winner Information
              </h3>
              <div className="flex items-center gap-3 p-3 rounded-lg" style={{ backgroundColor: colors.background.tertiary }}>
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: colors.success + '20' }}>
                  <CheckCircle className="w-5 h-5" style={{ color: colors.success }} />
                </div>
                <div>
                  <p style={{ color: colors.text.primary }} className="font-medium">
                    Congratulations! You won this auction
                  </p>
                  <p style={{ color: colors.text.secondary }} className="text-sm">
                    Your bid of ${winningBidAmount} was the highest
                  </p>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="flex items-start gap-2 p-3 rounded-lg" style={{ backgroundColor: colors.warning + '20', border: `1px solid ${colors.warning}50` }}>
              <AlertCircle className="w-5 h-5 mt-0.5" style={{ color: colors.warning }} />
              <div>
                <p className="text-sm font-medium" style={{ color: colors.text.primary }}>
                  Payment Required
                </p>
                <p className="text-sm" style={{ color: colors.text.secondary }}>
                  Complete your payment to claim this poll. Payment must be completed before the listing expires.
                </p>
              </div>
            </div>

            {/* Payment Method Selection */}
            <div className="space-y-2">
              <h4 className="text-sm" style={{ color: colors.text.secondary }}>Select Payment Method</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {enabledPaymentMethods.stripe && (
                  <Button 
                    variant={selectedPaymentMethod === 'stripe' ? 'default' : 'outline'} 
                    className="w-full" 
                    style={{ 
                      backgroundColor: selectedPaymentMethod === 'stripe' ? colors.brand.primary : colors.background.tertiary, 
                      color: colors.text.primary, 
                      borderColor: colors.ui.border 
                    }} 
                    onClick={() => setSelectedPaymentMethod('stripe')}
                  >
                    Stripe
                  </Button>
                )}
                {enabledPaymentMethods.paystack && (
                  <Button 
                    variant={selectedPaymentMethod === 'paystack' ? 'default' : 'outline'} 
                    className="w-full" 
                    style={{ 
                      backgroundColor: selectedPaymentMethod === 'paystack' ? colors.brand.primary : colors.background.tertiary, 
                      color: colors.text.primary, 
                      borderColor: colors.ui.border 
                    }} 
                    onClick={() => setSelectedPaymentMethod('paystack')}
                  >
                    Paystack
                  </Button>
                )}
                {enabledPaymentMethods.flutterwave && (
                  <Button 
                    variant={selectedPaymentMethod === 'flutterwave' ? 'default' : 'outline'} 
                    className="w-full" 
                    style={{ 
                      backgroundColor: selectedPaymentMethod === 'flutterwave' ? colors.brand.primary : colors.background.tertiary, 
                      color: colors.text.primary, 
                      borderColor: colors.ui.border 
                    }} 
                    onClick={() => setSelectedPaymentMethod('flutterwave')}
                  >
                    Flutterwave
                  </Button>
                )}
              </div>
            </div>

            {/* Final Confirmation Dialog */}
            {showConfirmation && (
              <div className="p-4 rounded-lg border-2" style={{ backgroundColor: colors.success + '10', borderColor: colors.success }}>
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5" style={{ color: colors.success }} />
                  <h4 style={{ color: colors.text.primary }} className="font-semibold">
                    Payment Confirmation
                  </h4>
                </div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span style={{ color: colors.text.secondary }}>Amount:</span>
                    <span style={{ color: colors.text.primary }}>${winningBidAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span style={{ color: colors.text.secondary }}>Method:</span>
                    <span style={{ color: colors.text.primary }}>{selectedPaymentMethod}</span>
                  </div>
                  {transactionId && (
                    <div className="flex justify-between">
                      <span style={{ color: colors.text.secondary }}>Transaction ID:</span>
                      <span style={{ color: colors.text.primary }} className="font-mono text-xs">
                        {transactionId}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-sm mt-2" style={{ color: colors.text.secondary }}>
                  Redirecting to payment gateway...
                </p>
              </div>
            )}

            {/* Payment Button */}
            <Button
              onClick={handlePayment}
              disabled={paying || showConfirmation}
              className="w-full flex items-center justify-center gap-2"
              style={{ backgroundColor: colors.success, color: colors.text.inverse }}
            >
              <CreditCard className="w-4 h-4" />
              {paying ? 'Processing...' : showConfirmation ? 'Redirecting...' : `Pay $${winningBidAmount}`}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

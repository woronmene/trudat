// This page must be server-protected; convert to server component and redirect if unauthenticated
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ArrowLeft, DollarSign, Clock, Eye, Edit, Trash2, Plus, TrendingUp } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { toast } from 'sonner';

interface Listing {
  id: string;
  listingType: 'bidding' | 'direct_purchase';
  minimumBid?: number;
  fixedPrice?: number;
  startDate: string;
  endDate: string;
  status: string;
  description?: string;
  createdAt: string;
  poll: {
    id: string;
    title: string;
    description: string;
    voteCount: number;
    commentCount: number;
  };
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

export default async function MyListingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/api/auth/signin');
  }
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchMyListings();
    }
  }, [session]);

  const fetchMyListings = async () => {
    try {
      const response = await fetch('/api/marketplace/my-listings');
      if (response.ok) {
        const data = await response.json();
        setListings(data.listings || []);
      } else {
        toast.error('Failed to load your listings');
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      toast.error('Failed to load your listings');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const response = await fetch(`/api/marketplace/listings/${listingId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('Listing deleted successfully');
        fetchMyListings(); // Refresh the list
      } else {
        toast.error('Failed to delete listing');
      }
    } catch (error) {
      console.error('Error deleting listing:', error);
      toast.error('Failed to delete listing');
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

  const getListingStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return colors.success;
      case 'expired':
        return colors.text.tertiary;
      case 'sold':
        return colors.brand.primary;
      default:
        return colors.text.secondary;
    }
  };

  const getCurrentHighestBid = (listing: Listing) => {
    if (!listing.bids || !listing.bids.length) return listing.minimumBid || 0;
    return Math.max(...listing.bids.map(bid => bid.bidAmount));
  };

  if (loading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            Loading your listings...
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

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2" style={{ color: colors.text.primary }}>
              My Listings
            </h1>
            <p style={{ color: colors.text.secondary }}>
              Manage your marketplace listings
            </p>
          </div>
          <Link href="/marketplace/create-listing">
            <Button style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
              <Plus className="w-4 h-4 mr-2" />
              Create Listing
            </Button>
          </Link>
        </div>

        {/* Listings */}
        {listings.length === 0 ? (
          <Card style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
            <CardContent className="text-center py-12">
              <TrendingUp className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
              <h3 className="text-lg font-semibold mb-2" style={{ color: colors.text.primary }}>
                No Listings Yet
              </h3>
              <p style={{ color: colors.text.secondary }} className="mb-6">
                You haven't created any listings yet. Start selling your polls in the marketplace!
              </p>
              <Link href="/marketplace/create-listing">
                <Button style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}>
                  Create Your First Listing
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {listings.map((listing) => (
              <Card key={listing.id} style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1" style={{ color: colors.text.primary }}>
                        {listing.poll.title}
                      </h3>
                      <p className="text-sm mb-2" style={{ color: colors.text.secondary }}>
                        {listing.poll.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ 
                                backgroundColor: listing.listingType === 'bidding' ? colors.warning : colors.success
                              }}
                            />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>{listing.listingType === 'bidding' ? t('marketplace.listingType.bidding') : t('marketplace.listingType.direct')}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <Badge 
                        variant="secondary" 
                        style={{ 
                          backgroundColor: getListingStatusColor(listing.status) + '20',
                          color: getListingStatusColor(listing.status)
                        }}
                      >
                        {listing.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>
                          {listing.listingType === 'bidding' ? 'Current Bid' : 'Price'}
                        </p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          ${listing.listingType === 'bidding' ? getCurrentHighestBid(listing) : listing.fixedPrice}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>Time Left</p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          {formatTimeLeft(listing.endDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>Bids</p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          {listing._count.bids}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4" style={{ color: colors.text.secondary }} />
                      <div>
                        <p className="text-sm" style={{ color: colors.text.secondary }}>Poll Stats</p>
                        <p className="font-semibold" style={{ color: colors.text.primary }}>
                          {listing.poll.voteCount} votes
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="text-sm" style={{ color: colors.text.tertiary }}>
                      Listed on {new Date(listing.createdAt).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => window.location.href = `/marketplace/listing/${listing.id}`}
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
                      {listing.status === 'active' && (
                        <>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => window.location.href = `/marketplace/listing/${listing.id}/edit`}
                                  style={{ 
                                    backgroundColor: colors.background.tertiary,
                                    color: colors.text.primary,
                                    borderColor: colors.ui.border
                                  }}
                                >
                                  <Edit className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Edit Listing</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleDeleteListing(listing.id)}
                                  style={{ 
                                    backgroundColor: colors.background.tertiary,
                                    color: colors.status.error,
                                    borderColor: colors.ui.border
                                  }}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Delete Listing</p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </>
                      )}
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

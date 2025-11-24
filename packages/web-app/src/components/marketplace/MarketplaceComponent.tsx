'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  Store, 
  Search, 
  Filter,
  Plus,
  TrendingUp,
  Clock,
  DollarSign,
  Eye,
  Star,
  X,
  ChevronDown,
  RefreshCw,
  Crown
} from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import { formatCurrency, calculateTimeRemaining } from '@/lib/marketplace';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { alertError } from '@/lib/customAlert';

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
  }>;
  highestBid?: {
    bidAmount: number;
    bidderId: string;
    createdAt: string;
  };
  _count: {
    bids: number;
  };
}

interface MarketplaceData {
  listings: MarketplaceListing[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export function MarketplaceComponent(): JSX.Element {
  const { data: session } = useSession();
  const { colors, currentTheme } = useTheme();
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('browse');
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [myListings, setMyListings] = useState<MarketplaceListing[]>([]);
  const [myBids, setMyBids] = useState<any[]>([]);
  const [myBidsStatus, setMyBidsStatus] = useState<'active' | 'ended' | 'all'>('active');
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    listingType: 'all',
    priceRange: { min: '', max: '' },
    sortBy: 'newest',
    timeRemaining: 'all'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  });

  // Delist confirmation dialog state
  const [showDelistConfirm, setShowDelistConfirm] = useState(false);
  const [pendingDelistId, setPendingDelistId] = useState<string | null>(null);
  const [submittingDelist, setSubmittingDelist] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const [noticeMessage, setNoticeMessage] = useState('');

  // Temporary typings to satisfy JSX element requirements for UI primitives
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TP: any = TooltipProvider as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TT: any = Tooltip as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TTrigger: any = TooltipTrigger as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TContent: any = TooltipContent as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TabsAny: any = Tabs as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TabsListAny: any = TabsList as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TabsTriggerAny: any = TabsTrigger as any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const TabsContentAny: any = TabsContent as any;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Refresh data when user returns to the page (e.g., after placing a bid)
  useEffect(() => {
    const handleFocus = () => {
      // Refresh data when the window regains focus
      if (activeTab === 'browse') {
        fetchListings(pagination.page);
      } else if (activeTab === 'my-listings') {
        fetchMyListings();
      } else if (activeTab === 'my-bids') {
        fetchMyBids();
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [activeTab, pagination.page]);

  // Refresh current tab data
  const refreshCurrentTab = () => {
    if (activeTab === 'browse') {
      fetchListings(pagination.page);
    } else if (activeTab === 'my-listings') {
      fetchMyListings();
    } else if (activeTab === 'my-bids') {
      fetchMyBids();
    }
  };

  // When user logs out, clear private data and redirect tab to Browse
  useEffect(() => {
    if (!session?.user) {
      if (activeTab === 'my-listings' || activeTab === 'my-bids') {
        setActiveTab('browse');
      }
      setMyListings([]);
      setMyBids([]);
    }
  }, [session]);

  // Fetch listings
  const fetchListings = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10'
      });
      
      if (searchTerm) {
        params.append('search', searchTerm);
      }

      // Add filter parameters
      if (filters.listingType !== 'all') {
        params.append('listingType', filters.listingType);
      }
      if (filters.priceRange.min) {
        params.append('minPrice', filters.priceRange.min);
      }
      if (filters.priceRange.max) {
        params.append('maxPrice', filters.priceRange.max);
      }
      if (filters.sortBy !== 'newest') {
        params.append('sortBy', filters.sortBy);
      }
      if (filters.timeRemaining !== 'all') {
        params.append('timeRemaining', filters.timeRemaining);
      }

      const response = await fetch(`/api/marketplace/listings?${params}`);
      if (response.ok) {
        const data: MarketplaceData = await response.json();
        setListings(data.listings || []);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
      // Show user-friendly error message
      alertError(t('marketplace.error'));
    } finally {
      setLoading(false);
    }
  };

  // Fetch user's listings
  const fetchMyListings = async () => {
    try {
      const response = await fetch(`/api/marketplace/my-listings?ts=${Date.now()}`, { cache: 'no-store', credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setMyListings(data.listings);
      } else if (response.status === 401) {
        setMyListings([]);
      }
    } catch (error) {
      console.error('Error fetching my listings:', error);
      setMyListings([]);
    }
  };

  // Fetch user's bids
  const fetchMyBids = async () => {
    try {
      const params = new URLSearchParams({
        status: myBidsStatus,
        ts: Date.now().toString()
      });
      const response = await fetch(`/api/marketplace/my-bids?${params}`, { cache: 'no-store', credentials: 'include' });
      if (response.ok) {
        const data = await response.json();
        setMyBids(data.bids || []);
      } else if (response.status === 401) {
        setMyBids([]);
      } else {
        setMyBids([]);
      }
    } catch (error) {
      console.error('Error fetching my bids:', error);
      setMyBids([]);
    }
  };

  useEffect(() => {
    fetchListings();
  }, [filters]); // Refetch when filters change

  useEffect(() => {
    if (activeTab === 'my-listings') {
      fetchMyListings();
    } else if (activeTab === 'my-bids') {
      fetchMyBids();
    }
  }, [activeTab, myBidsStatus]);

  // Initial fetch for all tabs when component mounts
  useEffect(() => {
    if (session?.user?.id) {
      fetchMyListings();
      fetchMyBids();
    }
  }, [session?.user?.id]);

  const handleSearch = () => {
    fetchListings(1);
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      listingType: 'all',
      priceRange: { min: '', max: '' },
      sortBy: 'newest',
      timeRemaining: 'all'
    });
  };

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, page }));
    fetchListings(page);
  };

  const handleCreateListing = () => {
    // Navigate to create listing page or open modal
    window.location.href = '/marketplace/create-listing';
  };

  const handleViewDetails = (listingId: string) => {
    // Navigate to listing details page
    window.location.href = `/marketplace/listing/${listingId}`;
  };

  const handleBidNow = (listingId: string) => {
    // Open bidding modal or navigate to bidding page
    window.location.href = `/marketplace/listing/${listingId}/bid`;
  };

  const handleBuyNow = (listingId: string, purchaseType: 'direct' | 'buy_now' = 'direct') => {
    // Navigate to the buy page, where the user can review details and choose gateway
    window.location.href = `/marketplace/listing/${listingId}/buy`;
  };

  const handleEditListing = (listingId: string) => {
    // Navigate to edit listing page
    window.location.href = `/marketplace/listing/${listingId}/edit`;
  };

  const handleDelist = (listingId: string) => {
    setPendingDelistId(listingId);
    setShowDelistConfirm(true);
  };

  const confirmDelist = async () => {
    if (!pendingDelistId) return;
    setSubmittingDelist(true);
    try {
      const res = await fetch(`/api/marketplace/listings/${pendingDelistId}/delist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNoticeMessage(t('marketplace.delistSuccess'));
        setShowNotice(true);
        setShowDelistConfirm(false);
        setPendingDelistId(null);
        fetchMyListings();
      } else {
        setNoticeMessage(data.error || t('marketplace.error'));
        setShowNotice(true);
      }
    } catch (e) {
      console.error('Error delisting:', e);
      setNoticeMessage(t('marketplace.error'));
      setShowNotice(true);
    } finally {
      setSubmittingDelist(false);
    }
  };

  const formatTimeLeft = (endDate: string | Date | undefined | null) => {
    if (!endDate) return '—';
    const date = typeof endDate === 'string' ? new Date(endDate) : endDate;
    if (isNaN(date.getTime())) return '—';
    const timeRemaining = calculateTimeRemaining(date);
    if (timeRemaining.expired) {
      return t('marketplace.expired');
    }
    if (timeRemaining.days > 0) {
      return t('marketplace.timeLeft.days', { days: timeRemaining.days, hours: timeRemaining.hours });
    }
    return t('marketplace.timeLeft.hours', { hours: timeRemaining.hours, minutes: timeRemaining.minutes });
  };

  const getCurrentHighestBid = (listing: MarketplaceListing) => {
    return listing.highestBid?.bidAmount || 0;
  };

  const getDisplayedMinimumOffer = (listing: MarketplaceListing) => {
    const base = listing.minimumBid || 0;
    if (!listing.highestBid) return base;
    return listing.highestBid.bidAmount + 10;
  };

  const isCurrentUserTopBidder = (listing: MarketplaceListing): boolean => {
    if (!session?.user) return false;
    if (!listing.highestBid) return false;
    return listing.highestBid.bidderId === (session.user as any).id;
  };

  // Avoid theme flash by masking only the UI shell before mount; hooks above remain stable
  if (!mounted) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl" style={{ backgroundColor: colors.background.primary }} />
    );
  }

  return (
    <div 
      className="container mx-auto px-4 py-8 max-w-6xl" 
      style={{ backgroundColor: colors.background.primary }}
    >
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex justify-center mb-4">
          <div className="p-4 rounded-full" style={{ backgroundColor: colors.brand.primary }}>
            {mounted && <Store className="w-12 h-12" style={{ color: colors.text.inverse }} />}
          </div>
        </div>
        <h1 className="text-4xl font-bold mb-4" style={{ color: colors.text.primary }}>MarketPlace</h1>
        <p className="text-xl max-w-2xl mx-auto" style={{ color: colors.text.secondary }}>
          {t('marketplace.subtitle')}
        </p>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5" style={{ color: colors.text.tertiary }} />
          <Input
            placeholder={t('marketplace.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="pl-10"
            style={{ 
              backgroundColor: colors.background.secondary,
              color: colors.text.primary,
              borderColor: colors.ui.border
            }}
          />
        </div>
        <div className="flex gap-2">
          <TP>
            <TT>
              <TTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={refreshCurrentTab}
                  disabled={loading}
                  className="flex items-center gap-2"
                  style={{ 
                    backgroundColor: colors.background.secondary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                >
                  <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  {t('common.refresh')}
                </Button>
              </TTrigger>
              <TContent>
                <p>{t('marketplace.refreshData')}</p>
              </TContent>
            </TT>
          </TP>
          <Button 
            variant="outline" 
            className="flex items-center gap-2" 
            style={{ 
              backgroundColor: colors.background.secondary,
              color: colors.text.primary,
              borderColor: colors.ui.border
            }}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="w-4 h-4" />
            {t('marketplace.filter')}
            <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </Button>
        </div>
        <TP>
          <TT>
            <TTrigger asChild>
              <Button 
                className="flex items-center justify-center" 
                style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                onClick={handleCreateListing}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </TTrigger>
            <TContent>
              <p>{t('marketplace.createListing')}</p>
            </TContent>
          </TT>
        </TP>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <Card className="mb-6" style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Listing Type Filter */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('marketplace.listingType')}
                </label>
                <select
                  value={filters.listingType}
                  onChange={(e) => handleFilterChange('listingType', e.target.value)}
                  className="w-full p-2 rounded border"
                  style={{ 
                    backgroundColor: colors.background.primary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                >
                  <option value="all">{t('marketplace.filter.allTypes')}</option>
                  <option value="direct_purchase">{t('marketplace.listingType.direct')}</option>
                  <option value="bidding">{t('marketplace.listingType.bidding')}</option>
                </select>
              </div>

              {/* Price Range Filter */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('marketplace.priceRange')}
                </label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder={t('marketplace.minPrice')}
                    value={filters.priceRange.min}
                    onChange={(e) => handleFilterChange('priceRange', { ...filters.priceRange, min: e.target.value })}
                    style={{ 
                      backgroundColor: colors.background.primary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border
                    }}
                  />
                  <Input
                    type="number"
                    placeholder={t('marketplace.maxPrice')}
                    value={filters.priceRange.max}
                    onChange={(e) => handleFilterChange('priceRange', { ...filters.priceRange, max: e.target.value })}
                    style={{ 
                      backgroundColor: colors.background.primary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border
                    }}
                  />
                </div>
              </div>

              {/* Sort By Filter */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('marketplace.sortBy')}
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  className="w-full p-2 rounded border"
                  style={{ 
                    backgroundColor: colors.background.primary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                >
                  <option value="newest">{t('marketplace.sort.newest')}</option>
                  <option value="oldest">{t('marketplace.sort.oldest')}</option>
                  <option value="price_low">{t('marketplace.sort.priceLow')}</option>
                  <option value="price_high">{t('marketplace.sort.priceHigh')}</option>
                  <option value="ending_soon">{t('marketplace.sort.endingSoon')}</option>
                </select>
              </div>

              {/* Time Remaining Filter */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: colors.text.primary }}>
                  {t('marketplace.timeRemaining')}
                </label>
                <select
                  value={filters.timeRemaining}
                  onChange={(e) => handleFilterChange('timeRemaining', e.target.value)}
                  className="w-full p-2 rounded border"
                  style={{ 
                    backgroundColor: colors.background.primary,
                    color: colors.text.primary,
                    borderColor: colors.ui.border
                  }}
                >
                  <option value="all">{t('marketplace.filter.allTime')}</option>
                  <option value="ending_today">{t('marketplace.filter.endingToday')}</option>
                  <option value="ending_week">{t('marketplace.filter.endingWeek')}</option>
                  <option value="ending_month">{t('marketplace.filter.endingMonth')}</option>
                </select>
              </div>
            </div>
            
            <div className="flex justify-end mt-4">
              <Button
                variant="outline"
                onClick={clearFilters}
                className="flex items-center gap-2"
                style={{ 
                  backgroundColor: colors.background.primary,
                  color: colors.text.primary,
                  borderColor: colors.ui.border
                }}
              >
                <X className="w-4 h-4" />
                {t('marketplace.clearFilters')}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <TabsAny value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsListAny className="grid w-full grid-cols-4" style={{ backgroundColor: colors.background.secondary }}>
          <TabsTriggerAny 
            value="browse" 
            style={{ 
              color: activeTab === 'browse' ? colors.text.inverse : colors.text.primary,
              backgroundColor: activeTab === 'browse' ? colors.brand.primary : 'transparent'
            }}
          >
            {t('marketplace.browse')}
          </TabsTriggerAny>
          {session?.user && (
          <TabsTriggerAny 
            value="my-listings" 
            style={{ 
              color: activeTab === 'my-listings' ? colors.text.inverse : colors.text.primary,
              backgroundColor: activeTab === 'my-listings' ? colors.brand.primary : 'transparent'
            }}
          >
            {t('marketplace.myListings')}
          </TabsTriggerAny>
          )}
          {session?.user && (
          <TabsTriggerAny 
            value="my-bids" 
            style={{ 
              color: activeTab === 'my-bids' ? colors.text.inverse : colors.text.primary,
              backgroundColor: activeTab === 'my-bids' ? colors.brand.primary : 'transparent'
            }}
          >
            {t('marketplace.myBids')}
          </TabsTriggerAny>
          )}
          <TabsTriggerAny 
            value="transactions" 
            style={{ 
              color: activeTab === 'transactions' ? colors.text.inverse : colors.text.primary,
              backgroundColor: activeTab === 'transactions' ? colors.brand.primary : 'transparent'
            }}
          >
            {t('marketplace.transactions')}
          </TabsTriggerAny>
        </TabsListAny>

        <TabsContentAny value="browse" className="space-y-6">
          {loading ? (
            <div className="text-center py-8" style={{ backgroundColor: colors.background.primary }}>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 mx-auto" style={{ borderColor: colors.brand.primary }}></div>
              <p className="mt-2" style={{ color: colors.text.secondary }}>{t('marketplace.loading')}</p>
            </div>
          ) : listings.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map((listing) => (
                <Card key={listing.id} className="hover:shadow-lg transition-shadow" style={{ backgroundColor: colors.background.secondary }}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg line-clamp-2" style={{ color: colors.text.primary }}>{listing.poll.title}</CardTitle>
                      <TP>
                        <TT>
                          <TTrigger asChild>
                            <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ 
                              backgroundColor: listing.status === 'sold' ? (colors as any).success + '20' : 
                                             listing.status === 'expired' ? (colors as any).warning + '20' : 
                                             colors.brand.primary,
                              color: currentTheme === 'dark' ? '#ffffff' : 
                                     (listing.status === 'sold' ? '#059669' : 
                                      listing.status === 'expired' ? '#1f2937' : '#ffffff'),
                              border: `1px solid ${currentTheme === 'dark' ? '#ffffff' : 
                                        (listing.status === 'sold' ? '#059669' : 
                                         listing.status === 'expired' ? '#1f2937' : '#ffffff')}`,
                              boxShadow: `0 0 0 1px ${currentTheme === 'dark' ? '#ffffff' : 
                                          (listing.status === 'sold' ? '#059669' : 
                                           listing.status === 'expired' ? '#1f2937' : '#ffffff')}`
                            }}>
                              {listing.status === 'sold' ? 'sold' : 
                               listing.status === 'expired' ? 'ended' : 'active'}
                            </div>
                          </TTrigger>
                          <TContent>
                            <p>{listing.status === 'sold' ? t('marketplace.status.sold') : 
                                listing.status === 'expired' ? t('marketplace.status.ended') : 
                                t('marketplace.status.active')}</p>
                          </TContent>
                        </TT>
                      </TP>
                    </div>
                    <CardDescription className="line-clamp-2" style={{ color: colors.text.secondary }}>
                      {listing.poll.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Price Information */}
                    {listing.listingType === 'bidding' ? (
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.minimumOffer')}:</span>
                          <span className="font-semibold flex items-center gap-1" style={{ color: colors.text.primary }}>
                            {formatCurrency(getDisplayedMinimumOffer(listing))}
                            {isCurrentUserTopBidder(listing) && (
                              <TP>
                                <TT>
                                  <TTrigger asChild>
                                    <span title={t('marketplace.bidderStatus.highest')} style={{ cursor: 'help' }}>*</span>
                                  </TTrigger>
                                  <TContent>
                                    <p>{t('marketplace.bidderStatus.highest')}</p>
                                  </TContent>
                                </TT>
                              </TP>
                            )}
                          </span>
                        </div>
                        {listing.buyNowPrice && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.buyNowPrice')}:</span>
                            <span className="font-semibold text-lg" style={{ color: colors.brand.primary }}>
                              {formatCurrency(listing.buyNowPrice)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between items-center">
                          <span className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.highestBid')}:</span>
                          <span className="font-semibold" style={{ color: colors.text.primary }}>
                            {formatCurrency(listing.highestBid?.bidAmount || 0)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: colors.text.secondary }}>{t('marketplace.fixedPrice')}:</span>
                        <span className="font-semibold text-lg" style={{ color: colors.text.primary }}>
                          {formatCurrency(listing.fixedPrice || 0)}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {formatTimeLeft(listing.endDate)}
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                      <span>{t('marketplace.bidsCount', { count: listing._count.bids })}</span>
                      <div className="flex gap-2">
                        <TP>
                          <TT>
                            <TTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex items-center justify-center" 
                                style={{ 
                                  backgroundColor: colors.background.tertiary,
                                  color: colors.text.primary,
                                  borderColor: colors.ui.border
                                }}
                                onClick={() => handleViewDetails(listing.id)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </TTrigger>
                            <TContent>
                              <p>{t('marketplace.viewDetails')}</p>
                            </TContent>
                          </TT>
                        </TP>
                        {listing.seller.id !== session?.user?.id && listing.status === 'active' && (
                          // Only show buttons for other users' active listings
                          <>
                            {listing.listingType === 'bidding' ? (
                              <>
                                <TP>
                                  <TT>
                                    <TTrigger asChild>
                                      <Button 
                                        size="sm" 
                                        className="flex items-center justify-center" 
                                        style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                                        onClick={() => handleBidNow(listing.id)}
                                      >
                                        <span className="text-xs sm:text-sm">Bid $</span>
                                      </Button>
                                    </TTrigger>
                                    <TContent>
                                      <p>{t('marketplace.bidNow')}</p>
                                    </TContent>
                                  </TT>
                                </TP>
                                {listing.buyNowPrice && (
                                  <TP>
                                    <TT>
                                      <TTrigger asChild>
                                        <Button 
                                          size="sm" 
                                          className="flex items-center justify-center" 
                                          style={{ backgroundColor: (colors as any).success, color: colors.text.inverse }}
                                          onClick={() => handleBuyNow(listing.id, 'buy_now')}
                                        >
                                          <span className="text-xs sm:text-sm">Buy $</span>
                                        </Button>
                                      </TTrigger>
                                      <TContent>
                                        <p>{t('marketplace.buyNow')}</p>
                                      </TContent>
                                    </TT>
                                  </TP>
                                )}
                              </>
                            ) : (
                              <TP>
                                <TT>
                                  <TTrigger asChild>
                                    <Button 
                                      size="sm" 
                                      className="flex items-center justify-center" 
                                      style={{ backgroundColor: (colors as any).success, color: colors.text.inverse }}
                                      onClick={() => handleBuyNow(listing.id, 'direct')}
                                    >
                                      <span className="text-xs sm:text-sm">Buy $</span>
                                    </Button>
                                  </TTrigger>
                                  <TContent>
                                    <p>{t('marketplace.buyNow')}</p>
                                  </TContent>
                                </TT>
                              </TP>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card style={{ backgroundColor: colors.background.secondary }}>
              <CardContent>
                <div className="text-center py-8" style={{ color: colors.text.secondary }}>
                  <Search className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
                  <p>No listings found</p>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Pagination */}
          {!loading && listings.length > 0 && pagination.pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
                style={{ 
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.ui.border
                }}
              >
                {t('pagination.previous')}
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, pagination.pages) }, (_, i) => {
                  const pageNum = i + 1;
                  const isActive = pageNum === pagination.page;
                  return (
                    <Button
                      key={pageNum}
                      variant={isActive ? "default" : "outline"}
                      size="sm"
                      onClick={() => handlePageChange(pageNum)}
                      style={{ 
                        backgroundColor: isActive ? colors.brand.primary : colors.background.secondary,
                        color: isActive ? colors.text.inverse : colors.text.primary,
                        borderColor: colors.ui.border
                      }}
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === pagination.pages}
                onClick={() => handlePageChange(pagination.page + 1)}
                style={{ 
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.ui.border
                }}
              >
                {t('pagination.next')}
              </Button>
            </div>
          )}
        </TabsContentAny>

        <TabsContentAny value="my-listings" className="space-y-6">
          {myListings.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myListings.map((listing) => (
                <Card key={listing.id} className="hover:shadow-lg transition-shadow" style={{ backgroundColor: colors.background.secondary }}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg line-clamp-2" style={{ color: colors.text.primary }}>{listing.poll.title}</CardTitle>
                      <TP>
                        <TT>
                          <TTrigger asChild>
                            <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ 
                              backgroundColor: listing.status === 'sold' ? (colors as any).success + '20' : 
                                             listing.status === 'expired' ? (colors as any).warning + '20' : 
                                             colors.brand.primary,
                              color: currentTheme === 'dark' ? '#ffffff' : 
                                     (listing.status === 'sold' ? '#059669' : 
                                      listing.status === 'expired' ? '#1f2937' : '#ffffff'),
                              border: `1px solid ${currentTheme === 'dark' ? '#ffffff' : 
                                        (listing.status === 'sold' ? '#059669' : 
                                         listing.status === 'expired' ? '#1f2937' : '#ffffff')}`,
                              boxShadow: `0 0 0 1px ${currentTheme === 'dark' ? '#ffffff' : 
                                          (listing.status === 'sold' ? '#059669' : 
                                           listing.status === 'expired' ? '#1f2937' : '#ffffff')}`
                            }}>
                              {listing.status === 'sold' ? 'sold' : 
                               listing.status === 'expired' ? 'ended' : 'active'}
                            </div>
                          </TTrigger>
                          <TContent>
                            <p>{listing.status === 'sold' ? t('marketplace.status.sold') : 
                                listing.status === 'expired' ? t('marketplace.status.ended') : 
                                t('marketplace.status.active')}</p>
                          </TContent>
                        </TT>
                      </TP>
                    </div>
                    <CardDescription className="line-clamp-2" style={{ color: colors.text.secondary }}>
                      {listing.poll.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                      <span>{t('marketplace.bidCount')}:</span>
                      <span>{listing._count.bids}</span>
                    </div>
                    
                    {/* Price Information */}
                    {listing.listingType === 'bidding' ? (
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                          <span>{t('marketplace.minimumOffer')}:</span>
                          <span className="font-semibold">{formatCurrency(getDisplayedMinimumOffer(listing))}</span>
                        </div>
                        {listing.buyNowPrice && (
                          <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                            <span>{t('marketplace.buyNowPrice')}:</span>
                            <span className="font-semibold" style={{ color: colors.brand.primary }}>${listing.buyNowPrice}</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                          <span>{t('marketplace.highestBid')}:</span>
                          <span className="font-semibold">${listing.highestBidAmount ?? (Array.isArray(listing.bids) && listing.bids.length ? listing.bids[0].bidAmount : 0)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center text-sm" style={{ color: colors.text.secondary }}>
                        <span>{t('marketplace.fixedPrice')}:</span>
                        <span className="font-semibold">${listing.fixedPrice || 0}</span>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1" 
                        style={{ 
                          backgroundColor: colors.background.tertiary,
                          color: colors.text.primary,
                          borderColor: colors.ui.border
                        }}
                        disabled={listing._count?.bids > 0}
                        onClick={() => listing._count?.bids > 0 ? undefined : handleEditListing(listing.id)}
                      >
                        {t('marketplace.editListing')}
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1" 
                        style={{ 
                          backgroundColor: colors.background.tertiary,
                          color: colors.text.primary,
                          borderColor: colors.ui.border
                        }}
                        onClick={() => handleViewDetails(listing.id)}
                      >
                        {t('marketplace.viewDetails')}
                      </Button>
                    </div>
                    {/* Delist button - always available */}
                    <div className="mt-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-full" 
                        style={{ 
                          backgroundColor: colors.status.error + '20',
                          color: colors.status.error,
                          borderColor: colors.status.error
                        }}
                        onClick={() => handleDelist(listing.id)}
                      >
                        {t('marketplace.delist')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card style={{ backgroundColor: colors.background.secondary }}>
              <CardHeader>
                <CardTitle style={{ color: colors.text.primary }}>{t('marketplace.myListings')}</CardTitle>
                <CardDescription style={{ color: colors.text.secondary }}>
                  {t('marketplace.noMyListings')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8" style={{ color: colors.text.secondary }}>
                  <Store className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
                  <p>{t('marketplace.noMyListings')}</p>
                  <Button 
                    className="mt-4" 
                    style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                    onClick={handleCreateListing}
                  >
                    {t('marketplace.createListing')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContentAny>

        <TabsContentAny value="my-bids" className="space-y-6">
          {/* Status Filter */}
          <div className="flex gap-2 mb-4">
            <Button
              variant={myBidsStatus === 'active' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMyBidsStatus('active')}
              style={{
                backgroundColor: myBidsStatus === 'active' ? colors.brand.primary : colors.background.tertiary,
                color: myBidsStatus === 'active' ? colors.text.inverse : colors.text.primary,
                borderColor: colors.ui.border
              }}
            >
              {t('marketplace.active')}
            </Button>
            <Button
              variant={myBidsStatus === 'ended' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMyBidsStatus('ended')}
              style={{
                backgroundColor: myBidsStatus === 'ended' ? colors.brand.primary : colors.background.tertiary,
                color: myBidsStatus === 'ended' ? colors.text.inverse : colors.text.primary,
                borderColor: colors.ui.border
              }}
            >
              {t('marketplace.ended')}
            </Button>
            <Button
              variant={myBidsStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMyBidsStatus('all')}
              style={{
                backgroundColor: myBidsStatus === 'all' ? colors.brand.primary : colors.background.tertiary,
                color: myBidsStatus === 'all' ? colors.text.inverse : colors.text.primary,
                borderColor: colors.ui.border
              }}
            >
              {t('marketplace.all')}
            </Button>
          </div>

          {myBids.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myBids.map((bid) => (
                <Card key={bid.id} className="hover:shadow-lg transition-shadow" style={{ backgroundColor: colors.background.secondary }}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg line-clamp-2" style={{ color: colors.text.primary }}>
                        {bid.listing?.poll?.title || 'Unknown Poll'}
                      </CardTitle>
                      <div className="flex items-center gap-1">
                        {/* Bidding Status Badge */}
                        <TP>
                          <TT>
                            <TTrigger asChild>
                              <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ 
                                backgroundColor: bid.biddingStatus === 'active' ? (colors as any).success + '20' : (colors as any).warning + '20',
                                color: currentTheme === 'dark' ? '#ffffff' : (bid.biddingStatus === 'active' ? (colors as any).success : '#1f2937'), // White in dark theme
                                border: `1px solid ${currentTheme === 'dark' ? '#ffffff' : (bid.biddingStatus === 'active' ? (colors as any).success : '#1f2937')}`, // White border in dark theme
                                boxShadow: `0 0 0 1px ${currentTheme === 'dark' ? '#ffffff' : (bid.biddingStatus === 'active' ? (colors as any).success : '#1f2937')}`
                              }}>
                                {bid.biddingStatus === 'active' ? t('marketplace.active') : t('marketplace.ended')}
                              </div>
                            </TTrigger>
                            <TContent>
                              <p>{bid.biddingStatus === 'active' ? t('marketplace.status.active') : t('marketplace.status.ended')}</p>
                            </TContent>
                          </TT>
                        </TP>
                        {/* Leading Bid Icon */}
                        {bid.isLeadingBid && (
                          <TP>
                            <TT>
                              <TTrigger asChild>
                                <div 
                                  className="flex items-center justify-center w-6 h-6 rounded-full"
                                  style={{ 
                                    backgroundColor: (colors as any).success + '20',
                                    color: (colors as any).success
                                  }}
                                >
                                  <Crown className="w-4 h-4" />
                                </div>
                              </TTrigger>
                              <TContent>
                                <p>{t('marketplace.leadingBid')}</p>
                              </TContent>
                            </TT>
                          </TP>
                        )}
                        {/* Winner Badge */}
                        {bid.isWinner && (
                          <TP>
                            <TT>
                              <TTrigger asChild>
                                <div className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ 
                                  backgroundColor: (colors as any).brand.primary + '20',
                                  color: currentTheme === 'dark' ? '#ffffff' : (colors as any).brand.primary, // White in dark theme
                                  border: `1px solid ${currentTheme === 'dark' ? '#ffffff' : (colors as any).brand.primary}`, // White border in dark theme
                                  boxShadow: `0 0 0 1px ${currentTheme === 'dark' ? '#ffffff' : (colors as any).brand.primary}`,
                                  fontWeight: 'bold' // Ensure text is bold for better visibility
                                }}>
                                  Winner
                                </div>
                              </TTrigger>
                              <TContent>
                                <p>{t('marketplace.winner')}</p>
                              </TContent>
                            </TT>
                          </TP>
                        )}
                      </div>
                    </div>
                    <CardDescription className="line-clamp-2" style={{ color: colors.text.secondary }}>
                      {bid.listing?.poll?.description || 'No description available'}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Bid Information */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: colors.text.secondary }}>Your Bid:</span>
                        <span className="font-semibold" style={{ color: colors.text.primary }}>
                          {formatCurrency(bid.bidAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: colors.text.secondary }}>Highest Bid:</span>
                        <span className="font-semibold" style={{ color: colors.text.primary }}>
                          {formatCurrency(bid.currentHighestBid || 0)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm" style={{ color: colors.text.secondary }}>Bid Time:</span>
                        <span className="font-semibold" style={{ color: colors.text.primary }}>
                          {new Date(bid.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Time Remaining for Active Listings */}
                    {bid.biddingStatus === 'active' && bid.endDate && (
                      <div className="flex items-center gap-2 p-2 rounded-lg text-sm" style={{ backgroundColor: colors.background.tertiary }}>
                        <Clock className="w-4 h-4" style={{ color: colors.text.secondary }} />
                        <span style={{ color: colors.text.secondary }}>
                          {formatTimeLeft(bid.endDate)}
                        </span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1" 
                        style={{ 
                          backgroundColor: colors.background.tertiary,
                          color: colors.text.primary,
                          borderColor: colors.ui.border
                        }}
                        onClick={() => handleViewDetails(bid.listing.id)}
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        View
                      </Button>
                      {bid.biddingStatus === 'active' && (
                        <Button 
                          size="sm" 
                          className="flex-1" 
                          style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                          onClick={() => handleBidNow(bid.listing.id)}
                        >
                          <DollarSign className="w-4 h-4 mr-1" />
                          Bid
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card style={{ backgroundColor: colors.background.secondary }}>
              <CardHeader>
                <CardTitle style={{ color: colors.text.primary }}>{t('marketplace.myBids')}</CardTitle>
                <CardDescription style={{ color: colors.text.secondary }}>
                  {t('marketplace.noMyBids')}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8" style={{ color: colors.text.secondary }}>
                  <TrendingUp className="w-12 h-12 mx-auto mb-4" style={{ color: colors.text.tertiary }} />
                  <p>{t('marketplace.noMyBids')}</p>
                  <Button 
                    className="mt-4" 
                    style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
                    onClick={() => setActiveTab('browse')}
                  >
                    {t('marketplace.browse')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContentAny>

        <TabsContentAny value="transactions" className="space-y-6">
          <div className="text-center">
            <Button 
              onClick={() => window.location.href = '/marketplace/transactions'}
              style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
            >
              {t('marketplace.viewTransactionHistory')}
            </Button>
          </div>
        </TabsContentAny>
      </TabsAny>

      {/* Delist Confirmation Dialog (themed) */}
      <Dialog open={showDelistConfirm} onOpenChange={setShowDelistConfirm}>
        <DialogContent style={{ backgroundColor: colors.background.secondary }}>
          <DialogHeader>
            <DialogTitle style={{ color: colors.text.primary }}>
              {t('marketplace.confirmDelistTitle')}
            </DialogTitle>
            <DialogDescription style={{ color: colors.text.primary }}>
              {t('marketplace.confirmDelistMessage')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              className="w-full sm:w-auto"
              style={{ backgroundColor: colors.background.tertiary, color: colors.text.primary, borderColor: colors.ui.border }}
              onClick={() => setShowDelistConfirm(false)}
              disabled={submittingDelist}
            >
              {t('common.cancel')}
            </Button>
            <Button
              className="w-full sm:w-auto"
              style={{ backgroundColor: colors.status.error, color: colors.text.inverse }}
              onClick={confirmDelist}
              disabled={submittingDelist}
            >
              {submittingDelist ? t('common.loading') : t('marketplace.delist')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Notice Dialog (themed, translated) */}
      <Dialog open={showNotice} onOpenChange={setShowNotice}>
        <DialogContent style={{ backgroundColor: colors.background.secondary }}>
          <DialogHeader>
            <DialogTitle style={{ color: colors.text.primary }}>
              {t('success')}
            </DialogTitle>
            <DialogDescription style={{ color: colors.text.primary }}>
              {noticeMessage}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              className="w-full sm:w-auto"
              style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
              onClick={() => setShowNotice(false)}
            >
              {t('common.ok')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 
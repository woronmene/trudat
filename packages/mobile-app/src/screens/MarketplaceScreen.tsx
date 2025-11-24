import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { useFeatureFlags } from '@/hooks/useFeatureFlags';
import { FEATURE_FLAGS } from '@trudat/shared';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Ionicons } from '@expo/vector-icons';

interface MarketplaceListing {
  id: string;
  listingType: 'bidding' | 'direct_purchase';
  minimumOffer?: number;
  buyNowPrice?: number;
  fixedPrice?: number;
  status: 'active' | 'sold' | 'expired' | 'cancelled' | 'delisted';
  description?: string;
  startDate: string;
  endDate: string;
  delistDate: string; // Auto-delist date (endDate + 72 hours)
  poll: {
    id: string;
    title: string;
    description: string;
    votes: number;
    comments: number;
  };
  seller: {
    id: string;
    username: string;
  };
  bids: Array<{
    id: string;
    bidAmount: number;
    bidderId: string;
    createdAt: string;
  }>;
  _count: {
    bids: number;
  };
}

export default function MarketplaceScreen() {
  const { colors, currentTheme } = useTheme();
  const { data: session } = useSession();
  const { isFeatureEnabled, loading: flagsLoading } = useFeatureFlags();
  const navigation = useNavigation();
  const route = useRoute();
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'browse' | 'my-listings' | 'my-bids'>('browse');
  
  // Get navigation parameters
  const { initialTab, highlightListing, highlightTransaction } = route.params as any || {};
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [myListings, setMyListings] = useState<MarketplaceListing[]>([]);
  const [myBids, setMyBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmPurchasePollId, setConfirmPurchasePollId] = useState<string | null>(null);
  const [confirmBidPollId, setConfirmBidPollId] = useState<string | null>(null);
  const [showNotice, setShowNotice] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMessage, setNoticeMessage] = useState('');

  const isMarketplaceEnabledByAdmin = isFeatureEnabled(FEATURE_FLAGS.MARKETPLACE_ENABLED);

  // Set initial tab from navigation parameters
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Fetch marketplace data
  useEffect(() => {
    if (isMarketplaceEnabledByAdmin && session?.user?.id) {
      fetchMarketplaceData();
    }
  }, [isMarketplaceEnabledByAdmin, session?.user?.id]);

  const fetchMarketplaceData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        fetchListings(),
        fetchMyListings(),
        fetchMyBids()
      ]);
    } catch (error) {
      console.error('Error fetching marketplace data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchListings = async () => {
    try {
      const response = await fetch('/api/marketplace/listings?cache=no-store&ts=' + Date.now());
      const data = await response.json();
      if (data.success) {
        setListings(data.listings || []);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
    }
  };

  const fetchMyListings = async () => {
    try {
      const response = await fetch('/api/marketplace/my-listings?cache=no-store&ts=' + Date.now());
      const data = await response.json();
      if (data.success) {
        setMyListings(data.listings || []);
      }
    } catch (error) {
      console.error('Error fetching my listings:', error);
    }
  };

  const fetchMyBids = async () => {
    try {
      const response = await fetch('/api/marketplace/my-bids?cache=no-store&ts=' + Date.now());
      const data = await response.json();
      if (data.success) {
        setMyBids(data.bids || []);
      }
    } catch (error) {
      console.error('Error fetching my bids:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMarketplaceData();
    setRefreshing(false);
  };

  const handleBuyNow = async (listingId: string, purchaseType: 'direct' | 'buy_now' = 'direct') => {
    try {
      const response = await fetch('/api/marketplace/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId,
          purchaseType
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        Alert.alert(
          t('marketplace.success'),
          t('marketplace.purchaseInitiated'),
          [{ text: t('common.ok') }]
        );
      } else {
        Alert.alert(
          t('marketplace.error'),
          data.error || t('marketplace.error'),
          [{ text: t('common.ok') }]
        );
      }
    } catch (error) {
      console.error('Error initiating purchase:', error);
      Alert.alert(
        t('marketplace.error'),
        t('marketplace.error'),
        [{ text: t('common.ok') }]
      );
    }
  };

  const handleBidNow = (listingId: string) => {
    navigation.navigate('BidPoll', { listingId });
  };

  const handleDelist = async (listingId: string) => {
    Alert.alert(
      t('marketplace.confirmDelist'),
      t('marketplace.confirmDelistMessage'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('marketplace.delist'),
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`/api/marketplace/listings/${listingId}/delist`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
              });

              const data = await response.json();

              if (response.ok && data.success) {
                setNoticeTitle(t('success'));
                setNoticeMessage(t('marketplace.delistSuccess'));
                setShowNotice(true);
                fetchMyListings();
              } else {
                setNoticeTitle(t('marketplace.error'));
                setNoticeMessage(data.error || t('marketplace.error'));
                setShowNotice(true);
              }
            } catch (error) {
              console.error('Error delisting:', error);
              setNoticeTitle(t('marketplace.error'));
              setNoticeMessage(t('marketplace.error'));
              setShowNotice(true);
            }
          }
        }
      ]
    );
  };

  const formatCurrency = (amount: number) => {
    return `$${amount.toFixed(2)}`;
  };

  const formatTimeLeft = (endDate: string, delistDate?: string) => {
    const now = new Date();
    const end = new Date(endDate);
    const delist = delistDate ? new Date(delistDate) : null;
    const diff = end.getTime() - now.getTime();
    
    if (diff <= 0) {
      // Check if we're past the delist date
      if (delist && now.getTime() > delist.getTime()) {
        return t('marketplace.status.delisted');
      }
      return t('marketplace.status.ended');
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h`;
    } else {
      return `${hours}h`;
    }
  };

  const getStatusBadge = (listing: MarketplaceListing) => {
    const now = new Date();
    const endDate = new Date(listing.endDate);
    const delistDate = new Date(listing.delistDate);
    
    let status = listing.status;
    let statusText = '';
    let statusColor = '';
    
    // Override status based on current time
    if (now.getTime() > delistDate.getTime()) {
      status = 'delisted';
      statusText = t('marketplace.status.delisted');
      statusColor = '#6B7280'; // Gray
    } else if (now.getTime() > endDate.getTime()) {
      status = 'expired';
      statusText = t('marketplace.status.ended');
      statusColor = '#F59E0B'; // Amber
    } else if (listing.status === 'sold') {
      statusText = t('marketplace.status.sold');
      statusColor = '#10B981'; // Green
    } else if (listing.status === 'active') {
      statusText = t('marketplace.status.active');
      statusColor = '#3B82F6'; // Blue
    } else {
      statusText = t(`marketplace.status.${listing.status}`);
      statusColor = '#6B7280'; // Gray
    }
    
    return { status, statusText, statusColor };
  };

  const getCurrentHighestBid = (listing: MarketplaceListing) => {
    if (listing.bids && listing.bids.length > 0) {
      return Math.max(...listing.bids.map(bid => bid.bidAmount));
    }
    return 0;
  };

  // Show loading state while feature flags are loading
  if (flagsLoading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>
            {t('marketplace.loading')}
          </Text>
        </View>
      </View>
    );
  }

  if (!isMarketplaceEnabledByAdmin) {
    return (
      <ScrollView style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Ionicons name="bag" size={48} color={colors.text.secondary} />
          <Text style={[styles.title, { color: colors.text.primary }]}>{t('marketplace.disabled.subtitle')}</Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>{t('marketplace.subtitle')}</Text>
        </View>

        <View style={[styles.section, { backgroundColor: colors.background.secondary }]}>
          <View style={[styles.disabledCard, { backgroundColor: colors.background.primary }]}>
            <Ionicons name="bag" size={64} color={colors.text.secondary} />
            <Text style={[styles.disabledTitle, { color: colors.text.primary }]}>{t('marketplace.disabled.title')}</Text>
            <Text style={[styles.disabledText, { color: colors.text.secondary }]}>{t('marketplace.disabled.desc')}</Text>
            
            <View style={[styles.featureInfo, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.featureInfoTitle, { color: colors.primary }]}>{t('marketplace.disabled.offersTitle')}</Text>
              <Text style={[styles.featureInfoText, { color: colors.text.secondary }]}>{t('marketplace.disabled.offers')}</Text>
            </View>

            <View style={[styles.warningBox, { backgroundColor: colors.warning + '20' }]}>
              <Ionicons name="information-circle" size={20} color={colors.warning} />
              <Text style={[styles.warningText, { color: colors.warning }]}>{t('marketplace.disabled.info')}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <>
    <ScrollView 
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Ionicons name="bag" size={48} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {t('marketplace.title')}
        </Text>
        <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
          {t('marketplace.subtitle')}
        </Text>
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor: colors.background.secondary }]}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'browse' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setActiveTab('browse')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'browse' ? colors.text.inverse : colors.text.primary }
          ]}>
            {t('marketplace.browse')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'my-listings' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setActiveTab('my-listings')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'my-listings' ? colors.text.inverse : colors.text.primary }
          ]}>
            {t('marketplace.myListings')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'my-bids' && { backgroundColor: colors.primary }
          ]}
          onPress={() => setActiveTab('my-bids')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'my-bids' ? colors.text.inverse : colors.text.primary }
          ]}>
            {t('marketplace.myBids')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>
            {t('marketplace.loading')}
            </Text>
        </View>
      ) : (
        <>
          {activeTab === 'browse' && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                {t('marketplace.browse')}
          </Text>
              {listings.length > 0 ? (
                listings.map((listing) => {
                  const statusBadge = getStatusBadge(listing);
                  return (
                  <View key={listing.id} style={[styles.pollCard, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.pollHeader}>
                <Text style={[styles.pollTitle, { color: colors.text.primary }]}>
                        {listing.poll.title}
                </Text>
                      <View style={[styles.badge, { 
                        backgroundColor: statusBadge.statusColor + '20',
                        borderWidth: 1,
                        borderColor: statusBadge.statusColor
                      }]}>
                        <Text style={[styles.badgeText, { 
                          color: statusBadge.statusColor
                        }]}>
                          {statusBadge.statusText}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.pollDescription, { color: colors.text.secondary }]}>
                      {listing.poll.description}
              </Text>
                    
                    {/* Price Information */}
                    {listing.listingType === 'bidding' ? (
                      <View style={styles.priceInfo}>
                        <View style={styles.priceRow}>
                          <Text style={[styles.priceLabel, { color: colors.text.secondary }]}>
                            {t('marketplace.minimumOffer')}:
                          </Text>
                          <Text style={[styles.priceValue, { color: colors.text.primary }]}>
                            {formatCurrency(listing.minimumOffer || 0)}
                          </Text>
                        </View>
                        {listing.buyNowPrice && (
                          <View style={styles.priceRow}>
                            <Text style={[styles.priceLabel, { color: colors.text.secondary }]}>
                              {t('marketplace.buyNowPrice')}:
                            </Text>
                            <Text style={[styles.priceValue, { color: colors.primary }]}>
                              {formatCurrency(listing.buyNowPrice)}
                            </Text>
                          </View>
                        )}
                        <View style={styles.priceRow}>
                          <Text style={[styles.priceLabel, { color: colors.text.secondary }]}>
                            {t('marketplace.highestBid')}:
                          </Text>
                          <Text style={[styles.priceValue, { color: colors.text.primary }]}>
                            {formatCurrency(getCurrentHighestBid(listing))}
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.priceInfo}>
                        <View style={styles.priceRow}>
                          <Text style={[styles.priceLabel, { color: colors.text.secondary }]}>
                            {t('marketplace.fixedPrice')}:
                          </Text>
                          <Text style={[styles.priceValue, { color: colors.text.primary }]}>
                            {formatCurrency(listing.fixedPrice || 0)}
                          </Text>
                        </View>
                      </View>
                    )}
              
              <View style={styles.pollStats}>
                <View style={styles.stat}>
                  <Ionicons name="people" size={16} color={colors.text.secondary} />
                  <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {listing.poll.votes} {t('marketplace.votes')}
                  </Text>
                </View>
                <View style={styles.stat}>
                  <Ionicons name="time" size={16} color={colors.text.secondary} />
                  <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {formatTimeLeft(listing.endDate, listing.delistDate)}
                  </Text>
                </View>
                <View style={styles.stat}>
                        <Ionicons name="person" size={16} color={colors.text.secondary} />
                  <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {listing.seller.username}
                  </Text>
                </View>
              </View>
              
                    <View style={styles.pollActions}>
                      {listing.seller.id !== session?.user?.id && statusBadge.status === 'active' && (
                        // Only show buttons for other users' active listings
                        <>
                          {listing.listingType === 'bidding' ? (
                            <>
                              <TouchableOpacity
                                style={[styles.buyButton, { backgroundColor: colors.primary }]}
                                onPress={() => handleBidNow(listing.id)}
                              >
                                <Ionicons name="cash" size={16} color={colors.text.inverse} />
                                <Text style={[styles.buyButtonText, { color: colors.text.inverse }]}>{t('marketplace.bidNow')}</Text>
                              </TouchableOpacity>
                              {listing.buyNowPrice && (
                                <TouchableOpacity
                                  style={[styles.buyButton, { backgroundColor: colors.success }]}
                                  onPress={() => handleBuyNow(listing.id, 'buy_now')}
                                >
                                  <Ionicons name="flash" size={16} color={colors.text.inverse} />
                                  <Text style={[styles.buyButtonText, { color: colors.text.inverse }]}>{t('marketplace.buyNow')}</Text>
                                </TouchableOpacity>
                              )}
                            </>
                          ) : (
                            <TouchableOpacity
                              style={[styles.buyButton, { backgroundColor: colors.success }]}
                              onPress={() => handleBuyNow(listing.id, 'direct')}
                            >
                              <Ionicons name="cash" size={16} color={colors.text.inverse} />
                              <Text style={[styles.buyButtonText, { color: colors.text.inverse }]}>{t('marketplace.buyNow')}</Text>
                            </TouchableOpacity>
                          )}
                        </>
                      )}
                      <TouchableOpacity
                        style={[styles.viewButton, { backgroundColor: colors.background.primary }]}
                        onPress={() => navigation.navigate('PollDetails', { pollId: listing.poll.id })}
                      >
                        <Ionicons name="eye" size={16} color={colors.text.primary} />
                        <Text style={[styles.viewButtonText, { color: colors.text.primary }]}>{t('marketplace.viewDetails')}</Text>
                </TouchableOpacity>
              </View>
                  </View>
                  );
                })
              ) : (
                <View style={[styles.emptyState, { backgroundColor: colors.background.secondary }]}>
                  <Ionicons name="bag-outline" size={48} color={colors.text.secondary} />
                  <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
                    {t('marketplace.noListings')}
                  </Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'my-listings' && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                {t('marketplace.myListings')}
              </Text>
              {myListings.length > 0 ? (
                myListings.map((listing) => (
                  <View key={listing.id} style={[styles.pollCard, { backgroundColor: colors.background.secondary }]}>
                    <View style={styles.pollHeader}>
                      <Text style={[styles.pollTitle, { color: colors.text.primary }]}>
                        {listing.poll.title}
                      </Text>
                      <View style={[styles.badge, { 
                        backgroundColor: listing.status === 'sold' ? colors.success + '20' : 
                                        listing.status === 'expired' ? colors.warning + '20' : 
                                        colors.primary + '20'
                      }]}>
                        <Text style={[styles.badgeText, { 
                          color: listing.status === 'sold' ? colors.success : 
                                 listing.status === 'expired' ? colors.warning : 
                                 '#ffffff'
                        }]}>
                          {listing.status === 'sold' ? 'sold' : 
                           listing.status === 'expired' ? 'ended' : 'active'}
                        </Text>
                      </View>
                    </View>
                    
                    <Text style={[styles.pollDescription, { color: colors.text.secondary }]}>
                      {listing.poll.description}
                    </Text>
                    
                    <View style={styles.pollStats}>
                      <View style={styles.stat}>
                        <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {t('marketplace.bidCount')}: {listing._count.bids}
                        </Text>
                      </View>
                      <View style={styles.stat}>
                        <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {t('marketplace.highestBid')}: {formatCurrency(getCurrentHighestBid(listing))}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.pollActions}>
                      <TouchableOpacity
                        style={[styles.viewButton, { backgroundColor: colors.background.primary }]}
                        onPress={() => navigation.navigate('PollDetails', { pollId: listing.poll.id })}
                      >
                        <Ionicons name="eye" size={16} color={colors.text.primary} />
                        <Text style={[styles.viewButtonText, { color: colors.text.primary }]}>{t('marketplace.viewDetails')}</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.delistButton, { backgroundColor: colors.error + '20' }]}
                        onPress={() => handleDelist(listing.id)}
                      >
                        <Ionicons name="trash" size={16} color={colors.error} />
                        <Text style={[styles.delistButtonText, { color: colors.error }]}>{t('marketplace.delist')}</Text>
                      </TouchableOpacity>
                    </View>
        </View>
                ))
              ) : (
                <View style={[styles.emptyState, { backgroundColor: colors.background.secondary }]}>
                  <Ionicons name="list-outline" size={48} color={colors.text.secondary} />
                  <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
                    {t('marketplace.noMyListings')}
                  </Text>
                </View>
              )}
            </View>
          )}

          {activeTab === 'my-bids' && (
        <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
                {t('marketplace.myBids')}
              </Text>
              {myBids.length > 0 ? (
                myBids.map((bid) => (
                  <View key={bid.id} style={[styles.pollCard, { backgroundColor: colors.background.secondary }]}>
                    <View style={styles.pollHeader}>
                      <Text style={[styles.pollTitle, { color: colors.text.primary }]}>
                        {bid.listing?.poll?.title || 'Unknown Poll'}
                      </Text>
                      {bid.isWinner && (
                        <View style={[styles.badge, { backgroundColor: colors.success + '20' }]}>
                          <Text style={[styles.badgeText, { color: colors.success }]}>
                            {t('marketplace.winner')}
            </Text>
                        </View>
                      )}
                    </View>
                    
                    <Text style={[styles.pollDescription, { color: colors.text.secondary }]}>
                      {bid.listing?.poll?.description || 'No description available'}
            </Text>
            
                    <View style={styles.pollStats}>
                      <View style={styles.stat}>
                        <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {t('marketplace.yourBidAmount')}: {formatCurrency(bid.bidAmount)}
                        </Text>
                      </View>
                      <View style={styles.stat}>
                        <Text style={[styles.statText, { color: colors.text.secondary }]}>
                          {t('marketplace.highestBid')}: {formatCurrency(bid.listing?.highestBidAmount || 0)}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={styles.pollActions}>
            <TouchableOpacity
                        style={[styles.viewButton, { backgroundColor: colors.background.primary }]}
                        onPress={() => navigation.navigate('PollDetails', { pollId: bid.listing?.poll?.id })}
            >
                        <Ionicons name="eye" size={16} color={colors.text.primary} />
                        <Text style={[styles.viewButtonText, { color: colors.text.primary }]}>{t('marketplace.viewDetails')}</Text>
            </TouchableOpacity>
          </View>
        </View>
                ))
              ) : (
                <View style={[styles.emptyState, { backgroundColor: colors.background.secondary }]}>
                  <Ionicons name="pricetag-outline" size={48} color={colors.text.secondary} />
                  <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
                    {t('marketplace.noMyBids')}
                  </Text>
                </View>
              )}
            </View>
          )}
        </>
      )}
    </ScrollView>

    {/* Themed Notice Modal for alerts (ensures white text on dark backgrounds) */}
    <Modal visible={showNotice} transparent animationType="fade" onRequestClose={() => setShowNotice(false)}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ width: '85%', borderRadius: 12, padding: 16, backgroundColor: colors.background.secondary, borderColor: colors.ui.border, borderWidth: 1 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', marginBottom: 8, color: colors.text.primary }}>{noticeTitle}</Text>
          <Text style={{ fontSize: 16, marginBottom: 16, color: colors.text.primary }}>{noticeMessage}</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
            <TouchableOpacity onPress={() => setShowNotice(false)} style={{ paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8, backgroundColor: colors.brand.primary }}>
              <Text style={{ color: colors.text.inverse, fontWeight: '600' }}>{t('common.ok')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    position: 'absolute',
    left: 20,
    top: 60,
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    marginTop: 5,
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  pollCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  pollHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  pollTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  pollDescription: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  priceInfo: {
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  priceLabel: {
    fontSize: 14,
  },
  priceValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  pollStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    marginLeft: 4,
  },
  pollActions: {
    flexDirection: 'row',
    gap: 8,
  },
  buyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  buyButtonText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  viewButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  viewButtonText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  delistButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  delistButtonText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 12,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 12,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
  },
  disabledCard: {
    alignItems: 'center',
    padding: 30,
    borderRadius: 12,
  },
  disabledTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  disabledText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  featureInfo: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    width: '100%',
  },
  featureInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  featureInfoText: {
    fontSize: 14,
    lineHeight: 20,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    width: '100%',
  },
  warningText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
}); 
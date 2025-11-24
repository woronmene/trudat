import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useSession } from '@/hooks/useSession';
import { Ionicons } from '@expo/vector-icons';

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
  delistDate: string; // Auto-delist date (endDate + 72 hours)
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

export default function BidPollScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { data: session } = useSession();
  const route = useRoute();
  const navigation = useNavigation();
  
  const { listingId } = route.params as { listingId: string };
  
  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchListing();
  }, [listingId]);

  const fetchListing = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/marketplace/listing/${listingId}?ts=${Date.now()}`, {
        cache: 'no-store'
      });
      
      if (response.ok) {
        const data = await response.json();
        setListing(data);
      } else {
        Alert.alert(
          t('marketplace.error'),
          t('marketplace.listingNotFound'),
          [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      console.error('Error fetching listing:', error);
      Alert.alert(
        t('marketplace.error'),
        t('marketplace.error'),
        [{ text: t('common.ok'), onPress: () => navigation.goBack() }]
      );
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchListing();
    setRefreshing(false);
  };

  const handleSubmitBid = async () => {
    if (!listing || !session) return;

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert(
        t('marketplace.error'),
        t('marketplace.bid.invalidAmount'),
        [{ text: t('common.ok') }]
      );
      return;
    }

    const currentBid = (listing.bids && listing.bids.length)
      ? Math.max(...listing.bids.map(b => b.bidAmount))
      : (listing.minimumBid || 0);
    const requiredMin = currentBid + 0.01;
    
    if (amount < requiredMin) {
      Alert.alert(
        t('marketplace.error'),
        t('marketplace.bid.mustBeAtLeast', { min: `$${requiredMin.toFixed(2)}` }),
        [{ text: t('common.ok') }]
      );
      return;
    }

    // Show confirmation dialog
    Alert.alert(
      t('marketplace.bid.confirm'),
      t('marketplace.bid.confirmMessage', { amount: `$${amount.toFixed(2)}` }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('marketplace.bid.place'), onPress: () => placeBid(amount) }
      ]
    );
  };

  const placeBid = async (amount: number) => {
    try {
      setSubmitting(true);
      const response = await fetch('/api/marketplace/bids', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listingId: listing!.id,
          amount: amount,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        Alert.alert(
          t('marketplace.success'),
          t('marketplace.bid.success'),
          [
            {
              text: t('common.ok'),
              onPress: () => navigation.navigate('Marketplace' as never, { initialTab: 'my-bids' } as never)
            }
          ]
        );
      } else {
        Alert.alert(
          t('marketplace.error'),
          data.error || t('marketplace.bid.failure'),
          [{ text: t('common.ok') }]
        );
      }
    } catch (error) {
      console.error('Error placing bid:', error);
      Alert.alert(
        t('marketplace.error'),
        t('marketplace.bid.failure'),
        [{ text: t('common.ok') }]
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (!listing) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {t('marketplace.listingNotFound')}
        </Text>
      </View>
    );
  }

  if (listing.listingType !== 'bidding') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {t('marketplace.listingNotBidding')}
        </Text>
      </View>
    );
  }

  if (listing.status !== 'active') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <Text style={[styles.errorText, { color: colors.error }]}>
          {t('marketplace.listingNotActive')}
        </Text>
      </View>
    );
  }

  const currentHighestBid = listing.bids && listing.bids.length > 0
    ? Math.max(...listing.bids.map(b => b.bidAmount))
    : (listing.minimumBid || 0);

  const minimumBid = Math.max(currentHighestBid + 0.01, listing.minimumBid || 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.brand.primary}
        />
      }
    >
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.ui.border }]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>
          {t('marketplace.placeBid')}
        </Text>
      </View>

      {/* Poll Info */}
      <View style={[styles.pollInfo, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.pollTitle, { color: colors.text.primary }]}>
          {listing.poll.title}
        </Text>
        <Text style={[styles.pollDescription, { color: colors.text.secondary }]}>
          {listing.poll.description}
        </Text>
        
        <View style={styles.pollStats}>
          <View style={styles.statItem}>
            <Ionicons name="people" size={16} color={colors.text.secondary} />
            <Text style={[styles.statText, { color: colors.text.secondary }]}>
              {listing.poll.voteCount} {t('common.votes')}
            </Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="chatbubble" size={16} color={colors.text.secondary} />
            <Text style={[styles.statText, { color: colors.text.secondary }]}>
              {listing.poll.commentCount} {t('common.comments')}
            </Text>
          </View>
        </View>
      </View>

      {/* Bidding Info */}
      <View style={[styles.biddingInfo, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          {t('marketplace.biddingInfo')}
        </Text>
        
        <View style={styles.bidInfoRow}>
          <Text style={[styles.bidInfoLabel, { color: colors.text.secondary }]}>
            {t('marketplace.currentHighestBid')}:
          </Text>
          <Text style={[styles.bidInfoValue, { color: colors.text.primary }]}>
            ${currentHighestBid.toFixed(2)}
          </Text>
        </View>
        
        <View style={styles.bidInfoRow}>
          <Text style={[styles.bidInfoLabel, { color: colors.text.secondary }]}>
            {t('marketplace.minimumBid')}:
          </Text>
          <Text style={[styles.bidInfoValue, { color: colors.brand.primary }]}>
            ${minimumBid.toFixed(2)}
          </Text>
        </View>
        
        <View style={styles.bidInfoRow}>
          <Text style={[styles.bidInfoLabel, { color: colors.text.secondary }]}>
            {t('marketplace.totalBids')}:
          </Text>
          <Text style={[styles.bidInfoValue, { color: colors.text.primary }]}>
            {listing._count.bids}
          </Text>
        </View>
      </View>

      {/* Bid Form */}
      <View style={[styles.bidForm, { backgroundColor: colors.background.secondary }]}>
        <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
          {t('marketplace.yourBid')}
        </Text>
        
        <View style={styles.inputContainer}>
          <Text style={[styles.inputLabel, { color: colors.text.primary }]}>
            {t('marketplace.bidAmount')}
          </Text>
          <View style={[styles.inputWrapper, { borderColor: colors.ui.border }]}>
            <Text style={[styles.currencySymbol, { color: colors.text.primary }]}>$</Text>
            <TextInput
              style={[styles.textInput, { color: colors.text.primary }]}
              value={bidAmount}
              onChangeText={setBidAmount}
              placeholder={minimumBid.toFixed(2)}
              placeholderTextColor={colors.text.secondary}
              keyboardType="numeric"
              returnKeyType="done"
              onSubmitEditing={handleSubmitBid}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[
            styles.submitButton,
            {
              backgroundColor: colors.brand.primary,
              opacity: submitting ? 0.6 : 1
            }
          ]}
          onPress={handleSubmitBid}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.submitButtonText}>
              {t('marketplace.bid.place')}
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Recent Bids */}
      {listing.bids && listing.bids.length > 0 && (
        <View style={[styles.recentBids, { backgroundColor: colors.background.secondary }]}>
          <Text style={[styles.sectionTitle, { color: colors.text.primary }]}>
            {t('marketplace.recentBids')}
          </Text>
          
          {listing.bids.slice(0, 5).map((bid, index) => (
            <View key={bid.id} style={[styles.bidItem, { borderBottomColor: colors.ui.border }]}>
              <View style={styles.bidHeader}>
                <Text style={[styles.bidderName, { color: colors.text.primary }]}>
                  {bid.bidder.username}
                </Text>
                <Text style={[styles.bidAmount, { color: colors.brand.primary }]}>
                  ${bid.bidAmount.toFixed(2)}
                </Text>
              </View>
              <Text style={[styles.bidDate, { color: colors.text.secondary }]}>
                {new Date(bid.createdAt).toLocaleDateString()}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  pollInfo: {
    margin: 16,
    padding: 16,
    borderRadius: 8,
  },
  pollTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  pollDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  pollStats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
  },
  biddingInfo: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  bidInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bidInfoLabel: {
    fontSize: 14,
  },
  bidInfoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  bidForm: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  currencySymbol: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  submitButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  recentBids: {
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
  },
  bidItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  bidderName: {
    fontSize: 14,
    fontWeight: '500',
  },
  bidAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  bidDate: {
    fontSize: 12,
  },
  errorText: {
    textAlign: 'center',
    fontSize: 16,
    marginTop: 50,
  },
});

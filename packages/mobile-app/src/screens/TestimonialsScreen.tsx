import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { apiClient } from '@/api/client';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import RotatingBanner from '@/components/ads/RotatingBanner';

interface Testimonial {
  id: string;
  content: string;
  rating: number;
  author: {
    username: string;
    userLevel: string;
  };
  createdAt: string;
  isApproved: boolean;
}

export default function TestimonialsScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const { colors } = useTheme();
  const { data: session } = useSession();
  const navigation = useNavigation();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>('');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newTestimonial, setNewTestimonial] = useState({
    content: '',
    rating: 5,
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/testimonials');
      setTestimonials(response.data);
      setError('');
    } catch (error: any) {
      console.error('Error fetching testimonials:', error);
      setError('Failed to load testimonials');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTestimonials();
    setRefreshing(false);
  };

  const handleSubmitTestimonial = async () => {
    if (!newTestimonial.content.trim()) {
      Alert.alert('Error', 'Please enter your testimonial');
      return;
    }

    if (newTestimonial.content.length < 10) {
      Alert.alert('Error', 'Testimonial must be at least 10 characters long');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiClient.post('/api/testimonials', {
        content: newTestimonial.content.trim(),
        rating: newTestimonial.rating,
      });

      if (response.data) {
        Alert.alert(
          'Success',
          'Thank you for your testimonial! It will be reviewed and published soon.',
          [
            {
              text: 'OK',
              onPress: () => {
                setShowSubmitModal(false);
                setNewTestimonial({ content: '', rating: 5 });
                fetchTestimonials();
              },
            },
          ]
        );
      }
    } catch (error: any) {
      console.error('Error submitting testimonial:', error);
      Alert.alert('Error', 'Failed to submit testimonial. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Ionicons name="star" key={index}
        size={16}
        color={index < rating ? '#F59E0B' : colors.text.secondary}
        fill={index < rating ? '#F59E0B' : 'transparent'}
      />
    ));
  };

  const renderTestimonialItem = ({ item: testimonial }: { item: Testimonial }) => (
    <View style={[styles.testimonialCard, { backgroundColor: colors.background.secondary }]}>
      <View style={styles.testimonialHeader}>
        <View style={styles.authorInfo}>
          <Text style={[styles.authorName, { color: colors.text.primary }]}>
            {testimonial.author.username}
          </Text>
          <View style={[styles.userLevelBadge, { backgroundColor: colors.brand.primary + '20' }]}>
            <Text style={[styles.userLevelText, { color: colors.brand.primary }]}>
              {testimonial.author.userLevel}
            </Text>
          </View>
        </View>
        <View style={styles.ratingContainer}>
          {renderStars(testimonial.rating)}
        </View>
      </View>
      
      <Text style={[styles.testimonialContent, { color: colors.text.primary }]}>
        "{testimonial.content}"
      </Text>
      
      <Text style={[styles.testimonialDate, { color: colors.text.secondary }]}>
        {formatDate(testimonial.createdAt)}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text.primary }]}>Testimonials</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.brand.primary} />
          <Text style={[styles.loadingText, { color: colors.text.primary }]}>
            Loading testimonials...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text.primary }]}>Testimonials</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowSubmitModal(true)}
        >
          <Ionicons name="add" size={24} color={colors.brand.primary} />
        </TouchableOpacity>
      </View>

      {error ? (
        <View style={[styles.errorContainer, { backgroundColor: colors.error + '20' }]}>
          <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : null}

      {/* Rotating banner near top of testimonials */}
      <RotatingBanner />

      {testimonials.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="chatbubble-outline" size={64} color={colors.text.secondary} />
          <Text style={[styles.emptyTitle, { color: colors.text.primary }]}>
            No testimonials yet
          </Text>
          <Text style={[styles.emptyDescription, { color: colors.text.secondary }]}>
            Be the first to share your experience with TruDat!
          </Text>
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: colors.brand.primary }]}
            onPress={() => setShowSubmitModal(true)}
          >
            <Text style={[styles.submitButtonText, { color: colors.text.inverse }]}>
              Write Testimonial
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={testimonials}
          renderItem={renderTestimonialItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.brand.primary]}
              tintColor={colors.brand.primary}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Submit Testimonial Modal */}
      <Modal
        visible={showSubmitModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background.primary }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowSubmitModal(false)}
            >
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Write Testimonial
            </Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.modalContent}>
            <Text style={[styles.modalLabel, { color: colors.text.primary }]}>
              Your Rating
            </Text>
            <View style={styles.ratingSelector}>
              {Array.from({ length: 5 }, (_, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => setNewTestimonial(prev => ({ ...prev, rating: index + 1 }))}
                >
                  <Ionicons name="star" size={32}
                    color={index < newTestimonial.rating ? '#F59E0B' : colors.text.secondary}
                    fill={index < newTestimonial.rating ? '#F59E0B' : 'transparent'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.modalLabel, { color: colors.text.primary }]}>
              Your Testimonial
            </Text>
            <TextInput
              style={[
                styles.testimonialInput,
                {
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.ui.border,
                },
              ]}
              value={newTestimonial.content}
              onChangeText={(text) => setNewTestimonial(prev => ({ ...prev, content: text }))}
              placeholder="Share your experience with TruDat..."
              placeholderTextColor={colors.text.secondary}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
            <Text style={[styles.charCount, { color: colors.text.secondary }]}>
              {newTestimonial.content.length}/500
            </Text>

            <TouchableOpacity
              style={[
                styles.submitModalButton,
                { backgroundColor: colors.brand.primary },
                submitting && { opacity: 0.6 }
              ]}
              onPress={handleSubmitTestimonial}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={colors.text.inverse} />
              ) : (
                <Text style={[styles.submitModalButtonText, { color: colors.text.inverse }]}>
                  Submit Testimonial
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  backButton: {
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  addButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    margin: 16,
    padding: 12,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  submitButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 16,
  },
  testimonialCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333333',
  },
  testimonialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
  userLevelBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  userLevelText: {
    fontSize: 10,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  testimonialContent: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  testimonialDate: {
    fontSize: 12,
    textAlign: 'right',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingTop: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  closeButton: {
    padding: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  ratingSelector: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 8,
  },
  testimonialInput: {
    height: 120,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  charCount: {
    fontSize: 12,
    textAlign: 'right',
    marginBottom: 24,
  },
  submitModalButton: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

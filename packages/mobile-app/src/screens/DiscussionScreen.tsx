import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { checkForumEligibility, triggerForumCreation, getPollForum } from '../api/forums';
import { Forum, ForumPost } from '../types/forum';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { useTheme } from '@/contexts/MobileThemeContext';

interface RouteParams {
  pollNumber: string;
  pollTitle: string;
}

export default function DiscussionScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const route = useRoute();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { pollNumber, pollTitle } = route.params as RouteParams;

  const [forum, setForum] = useState<Forum | null>(null);
  const [eligibility, setEligibility] = useState<{
    eligible: boolean;
    currentComments: number;
    threshold: number;
    hasForum: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    checkEligibility();
  }, [pollNumber]);

  const checkEligibility = async () => {
    try {
      setLoading(true);
      
      // Check if forum already exists
      const existingForum = await getPollForum(pollNumber);
      if (existingForum) {
        setForum(existingForum);
        setEligibility({
          eligible: false,
          currentComments: 0,
          threshold: 1000,
          hasForum: true,
        });
        return;
      }

      // Check eligibility for new forum creation
      const eligibilityData = await checkForumEligibility(pollNumber);
      setEligibility(eligibilityData);
    } catch (error) {
      console.error('Error checking eligibility:', error);
      Alert.alert(t('common.error'), t('discussion.error.failedToCheckEligibility'));
    } finally {
      setLoading(false);
    }
  };

  const handleCreateForum = async () => {
    if (!eligibility?.eligible) {
      Alert.alert(t('discussion.notEligible'), t('discussion.notEligibleMessage'));
      return;
    }

          Alert.alert(
        t('discussion.createForum.title'),
        t('discussion.createForum.message'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('discussion.createForum.confirm'),
          onPress: async () => {
            try {
              setCreating(true);
              const result = await triggerForumCreation(pollNumber);
              
              if (result.success) {
                Alert.alert(
                  t('discussion.forumCreated.title'),
                  t('discussion.forumCreated.message'),
                  [
                    {
                      text: t('common.ok'),
                      onPress: () => {
                        // Refresh the page or navigate to the forum
                        checkEligibility();
                      },
                    },
                  ]
                );
              } else {
                Alert.alert('Error', result.message || 'Failed to create forum');
              }
            } catch (error) {
              console.error('Error creating forum:', error);
              Alert.alert('Error', 'Failed to create forum');
            } finally {
              setCreating(false);
            }
          },
        },
      ]
    );
  };

  const handleAccessForum = () => {
    Alert.alert(
      'Access Forum',
            'The forum can be accessed from the main poll page using the "Forum" button below the poll results. You must be logged in to access the forum.',
      [{ text: 'OK' }]
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
        <Text style={[styles.loadingText, { color: colors.text.secondary }]}>Checking forum status...</Text>
      </View>
    );
  }

  if (forum) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
        <View style={[styles.header, { backgroundColor: colors.background.card, borderBottomColor: colors.ui.border }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.brand.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text.primary }]}>{t('forums.howItWorks.title')}</Text>
        </View>

        <ScrollView style={styles.content}>
          <View style={[styles.forumInfo, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.forumTitle, { color: colors.text.primary }]}>{forum.title}</Text>
            <Text style={[styles.forumDescription, { color: colors.text.secondary }]}>
              {t('forums.hero.subtitle')}
            </Text>
            <Text style={[styles.forumStats, { color: colors.text.tertiary }]}>
              {forum.postCount || 0} posts • Created automatically
            </Text>
          </View>

          <View style={[styles.notice, { backgroundColor: colors.brand.primary + '20' }]}>
            <Ionicons name="information-circle" size={20} color={colors.brand.primary} />
            <Text style={[styles.noticeText, { color: colors.brand.primary }]}>
              This forum was automatically created when the poll reached 1000+ comments.
              Original comments are now read-only. You can access the forum anytime from the poll page.
            </Text>
          </View>

          <View style={[styles.readOnlyNotice, { backgroundColor: colors.status.warning + '20' }]}>
            <Ionicons name="lock-closed" size={20} color={colors.status.warning} />
            <Text style={[styles.readOnlyText, { color: colors.status.warning }]}>
              {t('forums.howItWorks.step3.description')}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.accessButton, { backgroundColor: colors.brand.primary }]}
            onPress={handleAccessForum}
          >
            <Text style={[styles.accessButtonText, { color: colors.background.primary }]}>Access Forum</Text>
            <Ionicons name="open-outline" size={20} color={colors.background.primary} />
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <View style={[styles.header, { backgroundColor: colors.background.card, borderBottomColor: colors.ui.border }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.brand.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text.primary }]}>{t('forums.howItWorks.title')}</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.infoSection}>
          <Ionicons name="chatbubbles-outline" size={48} color={colors.brand.primary} />
          <Text style={[styles.infoTitle, { color: colors.text.primary }]}>{t('forums.howItWorks.title')}</Text>
          <Text style={[styles.infoDescription, { color: colors.text.secondary }]}>
            {t('forums.howItWorks.step1.description')}
          </Text>
        </View>

        {eligibility && (
          <View style={[styles.eligibilitySection, { backgroundColor: colors.background.card }]}>
            <Text style={[styles.eligibilityTitle, { color: colors.text.primary }]}>{t('forums.howItWorks.title')} Eligibility</Text>
            
            <View style={styles.requirement}>
              <Ionicons
                name={eligibility.currentComments >= eligibility.threshold ? "checkmark-circle" : "ellipse-outline"}
                size={20}
                color={eligibility.currentComments >= eligibility.threshold ? colors.status.success : colors.text.tertiary}
              />
              <Text style={[styles.requirementText, { color: colors.text.primary }]}>
                {eligibility.threshold}+ total comments (including replies)
              </Text>
              <Text style={[styles.requirementCount, { color: colors.text.tertiary }]}>
                {eligibility.currentComments} / {eligibility.threshold}
              </Text>
            </View>

            <View style={[styles.progressBar, { backgroundColor: colors.ui.border }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.min(
                      (eligibility.currentComments / eligibility.threshold) * 100,
                      100
                    )}%`,
                    backgroundColor: colors.brand.primary,
                  },
                ]}
              />
            </View>

            {eligibility.eligible ? (
              <View style={styles.eligibleSection}>
                <Text style={[styles.eligibleTitle, { color: colors.status.success }]}>🎉 Forum Creation Available!</Text>
                <Text style={[styles.eligibleDescription, { color: colors.text.secondary }]}>
                  This poll has reached the required engagement threshold. You can now create a dedicated forum.
                </Text>
                
                <View style={[styles.warningBox, { backgroundColor: colors.status.warning + '20' }]}>
                  <Ionicons name="warning" size={20} color={colors.status.warning} />
                  <Text style={[styles.warningText, { color: colors.status.warning }]}>
                    Creating a forum will make all existing comments read-only. New discussions will continue in the dedicated forum.
                  </Text>
                </View>
                
                <TouchableOpacity
                  style={[styles.createButton, { backgroundColor: colors.brand.primary }, creating && styles.createButtonDisabled]}
                  onPress={handleCreateForum}
                  disabled={creating}
                >
                  {creating ? (
                    <ActivityIndicator size="small" color={colors.background.primary} />
                  ) : (
                    <>
                      <Ionicons name="add-circle" size={20} color={colors.background.primary} />
                      <Text style={[styles.createButtonText, { color: colors.background.primary }]}>Create {t('forums.howItWorks.title')}</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.notEligibleSection}>
                <Text style={[styles.notEligibleTitle, { color: colors.status.error }]}>Not Yet Eligible</Text>
                <Text style={[styles.notEligibleDescription, { color: colors.text.secondary }]}>
                  This poll needs {eligibility.threshold - eligibility.currentComments} more comments to qualify for forum creation.
                </Text>
                <Text style={[styles.notEligibleTip, { color: colors.brand.primary }]}>
                  💡 Encourage more discussion by commenting and replying to others!
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={[styles.featuresSection, { backgroundColor: colors.background.card }]}>
          <Text style={[styles.featuresTitle, { color: colors.text.primary }]}>Forum Features</Text>
          
          <View style={styles.feature}>
            <Ionicons name="copy-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.featureText, { color: colors.text.primary }]}>
              All existing comments are automatically copied to the forum
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Ionicons name="lock-closed-outline" size={20} color={colors.status.warning} />
            <Text style={[styles.featureText, { color: colors.text.primary }]}>
              Original comments become read-only after forum creation
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Ionicons name="link-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.featureText, { color: colors.text.primary }]}>
              Direct link to updated poll results and status
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Ionicons name="notifications-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.featureText, { color: colors.text.primary }]}>
              Automatic notifications to poll creator and commenters
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Ionicons name="bookmark-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.featureText, { color: colors.text.primary }]}>
              Easy access via bookmark after first visit
            </Text>
          </View>
          
          <View style={styles.feature}>
            <Ionicons name="person-outline" size={20} color={colors.brand.primary} />
            <Text style={[styles.featureText, { color: colors.text.primary }]}>
              Forum access requires user login
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoSection: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  infoTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  infoDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  eligibilitySection: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
  },
  eligibilityTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  requirementText: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  requirementCount: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 20,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  eligibleSection: {
    alignItems: 'center',
  },
  eligibleTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  eligibleDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  warningBox: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    lineHeight: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  notEligibleSection: {
    alignItems: 'center',
  },
  notEligibleTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  notEligibleDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 20,
  },
  notEligibleTip: {
    fontSize: 14,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  featuresSection: {
    borderRadius: 12,
    padding: 20,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 12,
    lineHeight: 20,
  },
  forumInfo: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  forumTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  forumDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  forumStats: {
    fontSize: 12,
  },
  notice: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    lineHeight: 20,
  },
  readOnlyNotice: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  readOnlyText: {
    flex: 1,
    fontSize: 14,
    marginLeft: 8,
    lineHeight: 20,
  },
  accessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 8,
  },
  accessButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginRight: 8,
  },
}); 
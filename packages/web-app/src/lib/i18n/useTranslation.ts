'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';


export type Language = 'English' | 'Spanish' | 'French' | 'German' | 'Chinese' | 'Italian' | 'Pidgin' | 'Swahili' | 'Portuguese' | 'Russian' | 'Japanese' | 'Korean' | 'Arabic' | 'Hindi' | 'Hebrew';

interface TranslationValue {
  value: string;
  singular?: string;
  plural?: string;
}

// Cache for loaded translations
const translationCache: { [lang: string]: { [key: string]: TranslationValue } } = {};

// Fallback translations (English)
const fallbackTranslations: { [key: string]: TranslationValue } = {
  'comments.reply': { value: 'Reply' },
  'comments.replies': { value: 'replies' },
  'comments.loadMore': { value: 'Load More' },
  'comments.viewAll': { value: 'View All' },
  'comments.showLess': { value: 'Show Less' },
  'comments.loginToComment': { value: 'Login to comment' },
  'comments.title': { value: 'Comments' },
  'comments.placeholder': { value: 'Write a comment...' },
  'comments.submit': { value: 'Submit' },
  'comments.anonymous': { value: 'Anonymous' },
  'comments.cancel': { value: 'Cancel' },
  'poll.upgradeRequired': { value: 'Upgrade Required' },
  'poll.close': { value: 'Close' },
  'poll.viewPlans': { value: 'View Plans' },
  'poll.upgradeToRemoveAds': { value: 'Upgrade to remove ads' },
  'profile.title': { value: 'Profile Settings' },
  'profile.description': { value: 'Update your personal information and preferences' },
  'profile.firstName': { value: 'First Name' },
  'profile.lastName': { value: 'Last Name' },
  'profile.ethnicity': { value: 'Ethnicity' },
  'profile.gender': { value: 'Gender' },
  'profile.dateOfBirth': { value: 'Date of Birth' },
  'profile.preferredCategories': { value: 'Preferred Categories' },
  'profile.saveChanges': { value: 'Save Changes' },
  'profile.saving': { value: 'Saving...' },
  'profile.completeProfile': { value: 'Complete Your Profile' },
  'profile.completeDescription': { value: 'Add more information to unlock all features' },
  'createPoll.title': { value: 'Create Poll' },
  'createPoll.description': { value: 'Create a new poll to gather insights' },
  'createPoll.question': { value: 'Poll Question' },
  'createPoll.description': { value: 'Description' },
  'createPoll.options': { value: 'Options' },
  'createPoll.addOption': { value: 'Add Option' },
  'createPoll.removeOption': { value: 'Remove Option' },
  'createPoll.categories': { value: 'Categories' },
  'createPoll.visibility': { value: 'Visibility' },
  'createPoll.public': { value: 'Public' },
  'createPoll.private': { value: 'Private' },
  'createPoll.anonymous': { value: 'Anonymous' },
  'createPoll.createPoll': { value: 'Create Poll' },
  'createPoll.creating': { value: 'Creating...' },
  'dashboard.title': { value: 'Dashboard' },
  'dashboard.welcome': { value: 'Welcome back' },
  'dashboard.quickActions': { value: 'Quick Actions' },
  'dashboard.createPoll': { value: 'Create Poll' },
  'dashboard.viewPolls': { value: 'View Polls' },
  'dashboard.analytics': { value: 'Analytics' },
  'dashboard.premiumFeatures': { value: 'Premium Features' },
  'bookmarks.title': { value: 'Bookmarks' },
  'bookmarks.description': { value: 'Your saved polls' },
  'bookmarks.noBookmarks': { value: 'No bookmarks yet' },
  'bookmarks.removeBookmark': { value: 'Remove bookmark' },
  'testimonials.title': { value: 'Testimonials' },
  'testimonials.subtitle': { value: 'Hear what our users are saying...' },
  'testimonials.noTestimonials': { value: 'No testimonials available yet' },
  'testimonials.loading': { value: 'Loading testimonials...' },
  'testimonials.error': { value: 'Failed to load testimonials' },
  'testimonials.previous': { value: 'Previous' },
  'testimonials.next': { value: 'Next' },
  'testimonials.submitTestimonial': { value: 'Submit a testimonial' },
  'testimonials.submitYourTestimonial': { value: 'Submit Your Testimonial' },
  'testimonials.shareExperience': { value: 'Share your experience with TruDat' },
  'testimonials.placeholder': { value: 'Tell us about your experience with TruDat...' },
  'testimonials.submit': { value: 'Submit Testimonial' },
  'testimonials.submitting': { value: 'Submitting...' },
  'testimonials.success': { value: 'Testimonial submitted successfully! It will be reviewed and published soon.' },
  'testimonials.error.submit': { value: 'Failed to submit testimonial' },
  'testimonials.error.tryAgain': { value: 'Failed to submit testimonial. Please try again.' },
  'testimonials.cancel': { value: 'Cancel' },
  'aboutUs.title': { value: 'About Us' },
  'aboutUs.description': { value: 'Learn more about TruDat' },
  'managePolls.title': { value: 'Manage Polls' },
  'managePolls.description': { value: 'Manage your created polls' },
  'managePolls.noPolls': { value: 'No polls created yet' },
  'managePolls.createFirstPoll': { value: 'Create your first poll' },
  'voteHistory.title': { value: 'Vote History' },
  'voteHistory.description': { value: 'Your voting activity' },
  'voteHistory.noVotes': { value: 'No votes yet' },
  'analytics.title': { value: 'Analytics' },
  'analytics.description': { value: 'Poll analytics and insights' },
  'heatMap.title': { value: 'Heat Map' },
  'heatMap.description': { value: 'Geographic voting patterns' },
  'heatMap.zoomIn': { value: 'Zoom in' },
  'heatMap.zoomOut': { value: 'Zoom out' },
  'heatMap.increasePointSize': { value: 'Increase point size' },
  'heatMap.decreasePointSize': { value: 'Decrease point size' },
  'heatMap.pollOptions': { value: 'Poll Options' },
  'heatMap.uniqueVoters': { value: 'unique voters' },
  'discussion.title': { value: 'Discussion' },
  'discussion.description': { value: 'Community discussions' },
  'marketplace.title': { value: 'Marketplace' },
  'marketplace.description': { value: 'Poll marketplace' },
  'help.title': { value: 'Help' },
  'help.description': { value: 'Help and support' },
  'notifications.title': { value: 'Notifications' },
  'notifications.description': { value: 'Your notifications' },
  'notifications.noNotifications': { value: 'No notifications' },
  'settings.title': { value: 'Settings' },
  'settings.general': { value: 'General' },
  'settings.subscription': { value: 'Subscription' },
  'settings.helpAndFeedback': { value: 'Help & Feedback' },
  'settings.language': { value: 'Language' },
  'legal.useLicense': { value: 'Use License' },
  'categories.nameRequired': { value: 'Category name is required' },
  'categories.categorySelected': { value: 'Category selected' },
  'categories.createError': { value: 'Error creating category' },
  'categories.createdSuccess': { value: 'Category created successfully' },
  'categories.createdPending': { value: 'Category created and pending approval' },
  'categories.searching': { value: 'Searching' },
  'categories.creating': { value: 'Creating' },
  'categories.createNew': { value: 'Create new category' },
  'categories.startTyping': { value: 'Start typing to search categories' },
  'categories.selectedCount': { value: '{{selected}} of {{max}} categories selected' },
  'categories.requiredForVoting': { value: 'Categories are required for voting on mobile apps' },
  'suggestedPolls.title': { value: 'Suggested Polls' },
  
  // Forum translations
  'forum.title': { value: 'Forum' },
  'forum.addReply': { value: 'Add a Reply' },
  'forum.placeholder.reply': { value: 'What are your thoughts? Share your perspective...' },
  'forum.actions.cancel': { value: 'Cancel' },
  'forum.actions.reply': { value: 'Reply' },
  'forum.empty.noReplies': { value: 'No replies yet' },
  'forum.empty.startDiscussion': { value: 'Be the first to start the discussion!' },
  'forum.sidebar.trending': { value: 'Trending' },
  'forum.sidebar.recent': { value: 'Recent' },
  'forum.sidebar.mostActive': { value: 'Most Active' },
  'forum.stats.totalReplies': { value: 'Total Replies' },
  'forum.stats.created': { value: 'Created' },
  'forum.stats.lastActivity': { value: 'Last Activity' },
  'forum.newPost.create': { value: 'Create a new post' },
  'forum.newPost.titlePlaceholder': { value: 'Title (max 300 characters)' },
  'forum.newPost.bodyPlaceholder': { value: 'Body (optional, up to 40,000 characters)' },
  'forum.actions.translate': { value: 'Translate' },
  'forum.migratedFromComments': { value: 'Migrated from comments' },
  'forum.migratedReply': { value: 'Migrated reply' },
  'forum.discussion.title': { value: 'Forum Discussion' },
  'forum.discussion.thread': { value: 'Discussion Thread' },
  'forum.discussion.replies': { value: 'replies' },
  'forum.search.placeholder': { value: 'Search discussions...' },
  'forum.actions.edit': { value: 'Edit' },
  'forum.actions.delete': { value: 'Delete' },
  'forum.actions.flag': { value: 'Flag' },
  'forum.actions.share': { value: 'Share' },
  'forum.actions.addImage': { value: 'Add image' },
  'forum.actions.addLink': { value: 'Add link' },
  'forum.actions.emoji': { value: 'Emoji' },
  'forum.actions.postReply': { value: 'Post Reply' },
  'forum.actions.post': { value: 'Post' },
  'forum.actions.posting': { value: 'Posting...' },
  'forum.actions.hide': { value: 'Hide' },
  'forum.actions.startNewPost': { value: 'Start a new post' },
  'forum.placeholder.thoughts': { value: 'What are your thoughts? Share your perspective...' },
  'forum.placeholder.url': { value: 'Enter URL...' },
  'forum.actions.add': { value: 'Add' },
  'forum.actions.clear': { value: 'Clear' },
  'forum.sidebar.relatedDiscussions': { value: 'Related Discussions' },
  'forum.sidebar.noTrendingTopics': { value: 'No trending topics' },
  'forum.sidebar.noRecentTopics': { value: 'No recent topics' },
  'forum.sidebar.noActiveTopics': { value: 'No active topics' },
  'forum.sidebar.forumStats': { value: 'Forum Stats' },
  'forum.sidebar.relatedDiscussionsStats': { value: 'Related Discussions & Stats' },
  'forum.sidebar.stats': { value: 'Stats' },
  'forum.sidebar.replies': { value: 'Replies' },
  'forum.sidebar.never': { value: 'Never' },
  'forum.actions.backToTop': { value: 'Back to top' },
  'forum.poll.status.ended': { value: 'Poll Ended' },
  'forum.poll.createdBy': { value: 'Created by' },
  'forum.poll.uniqueVoters': { value: 'Unique Voters' },
  'forum.poll.goToPoll': { value: 'Go To Poll' },
  'forum.actions.saveChanges': { value: 'Save Changes' },
  'forum.actions.characters': { value: 'characters' },
  'forum.migratedFromComments': { value: 'Migrated from comments' },
  'forum.migratedFromPollComments': { value: 'Migrated from poll comments' },
  'forum.userLevel': { value: 'Level' },
  'forum.anonymous': { value: 'Anonymous' },
  'forum.confirm.deleteReply': { value: 'Are you sure you want to delete this reply?' },
  'forum.alert.contentFlagged': { value: 'Content has been flagged for review' },
  'forum.alert.imageUploadFailed': { value: 'Image upload failed' },
  'forum.alert.failedToPostReply': { value: 'Failed to post reply' },
  'forum.alert.failedToCreatePost': { value: 'Failed to create post' },
  'forum.alert.failedToGetPresignedUrl': { value: 'Failed to get presigned URL' },
  'forum.alert.failedToUploadToS3': { value: 'Failed to upload to S3' },
  'forum.actions.edit': { value: 'Edit' },
  'forum.actions.delete': { value: 'Delete' },
  'forum.actions.flag': { value: 'Flag' },
  'forum.actions.addImage': { value: 'Add image' },
  'forum.actions.emoji': { value: 'Emoji' },
  'forum.actions.posting': { value: 'Posting...' },
  'forum.actions.post': { value: 'Post' },
  'forum.actions.add': { value: 'Add' },
  'forum.actions.clear': { value: 'Clear' },
  'forum.placeholder.url': { value: 'Enter URL...' },
  'forum.placeholder.thoughts': { value: 'What are your thoughts? Share your perspective...' },
  'forum.sidebar.relatedDiscussions': { value: 'Related Discussions' },
  'forum.sidebar.noTrendingTopics': { value: 'No trending topics' },
  'forum.sidebar.noRecentTopics': { value: 'No recent topics' },
  'forum.sidebar.noActiveTopics': { value: 'No active topics' },
  'forum.sidebar.forumStats': { value: 'Forum Stats' },
  'forum.sidebar.relatedDiscussionsStats': { value: 'Related Discussions & Stats' },
  'forum.sidebar.stats': { value: 'Stats' },
  'forum.sidebar.replies': { value: 'Replies' },
  'forum.sidebar.never': { value: 'Never' },
  'forum.actions.backToTop': { value: 'Back to top' },
  'forum.poll.status.ended': { value: 'Poll Ended' },
  'forum.poll.createdBy': { value: 'Created by' },
  'forum.poll.uniqueVoters': { value: 'Unique Voters' },
  'forum.poll.goToPoll': { value: 'Go To Poll' }
};

// Load translations for a specific language
const loadTranslations = async (language: Language): Promise<{ [key: string]: TranslationValue }> => {
  if (translationCache[language]) {
    return translationCache[language];
  }

  // For now, return English fallback for all languages
  // TODO: Implement proper language loading from shared translations
  if (language === 'French') {
    // Create French translations by translating the English ones
    const frenchTranslations: { [key: string]: TranslationValue } = {};
    
    Object.entries(fallbackTranslations).forEach(([key, translation]) => {
      if (key.startsWith('forum.')) {
        // Translate forum keys to French
        const frenchValue = getFrenchTranslation(key, translation.value);
        frenchTranslations[key] = { value: frenchValue };
      } else {
        // Keep other keys in English for now
        frenchTranslations[key] = translation;
      }
    });
    
    translationCache[language] = frenchTranslations;
    return frenchTranslations;
  }
  
  // Default to English for other languages
  translationCache[language] = fallbackTranslations;
  return fallbackTranslations;
};

// Simple French translations for forum keys
const getFrenchTranslation = (key: string, englishValue: string): string => {
  const frenchMap: { [key: string]: string } = {
    'forum.title': 'Forum',
    'forum.addReply': 'Ajouter une réponse',
    'forum.placeholder.reply': 'Que pensez-vous ? Partagez votre perspective...',
    'forum.actions.cancel': 'Annuler',
    'forum.actions.reply': 'Répondre',
    'forum.empty.noReplies': 'Aucune réponse pour le moment',
    'forum.empty.startDiscussion': 'Soyez le premier à commencer la discussion !',
    'forum.sidebar.trending': 'Tendances',
    'forum.sidebar.recent': 'Récent',
    'forum.sidebar.mostActive': 'Plus actif',
    'forum.stats.totalReplies': 'Total des réponses',
    'forum.stats.created': 'Créé',
    'forum.stats.lastActivity': 'Dernière activité',
    'forum.newPost.create': 'Créer un nouveau post',
    'forum.newPost.titlePlaceholder': 'Titre (max 300 caractères)',
    'forum.newPost.bodyPlaceholder': 'Corps (optionnel, jusqu\'à 40 000 caractères)',
    'forum.actions.translate': 'Traduire',
    'forum.migratedFromComments': 'Migré depuis les commentaires',
    'forum.migratedReply': 'Réponse migrée',
    'forum.discussion.title': 'Discussion du forum',
    'forum.discussion.thread': 'Fil de discussion',
    'forum.discussion.replies': 'réponses',
    'forum.search.placeholder': 'Rechercher des discussions...',
    'forum.actions.edit': 'Modifier',
    'forum.actions.delete': 'Supprimer',
    'forum.actions.flag': 'Signaler',
    'forum.actions.share': 'Partager',
    'forum.actions.addImage': 'Ajouter une image',
    'forum.actions.addLink': 'Ajouter un lien',
    'forum.actions.emoji': 'Emoji',
    'forum.actions.postReply': 'Publier une réponse',
    'forum.actions.post': 'Publier',
    'forum.actions.posting': 'Publication...',
    'forum.actions.hide': 'Masquer',
    'forum.actions.startNewPost': 'Commencer un nouveau post',
    'forum.placeholder.thoughts': 'Que pensez-vous ? Partagez votre perspective...',
    'forum.placeholder.url': 'Entrez l\'URL...',
    'forum.actions.add': 'Ajouter',
    'forum.actions.clear': 'Effacer',
    'forum.sidebar.relatedDiscussions': 'Discussions connexes',
    'forum.sidebar.noTrendingTopics': 'Aucun sujet tendance',
    'forum.sidebar.noRecentTopics': 'Aucun sujet récent',
    'forum.sidebar.noActiveTopics': 'Aucun sujet actif',
    'forum.sidebar.forumStats': 'Statistiques du forum',
    'forum.sidebar.relatedDiscussionsStats': 'Discussions connexes et statistiques',
    'forum.sidebar.stats': 'Statistiques',
    'forum.sidebar.replies': 'Réponses',
    'forum.sidebar.never': 'Jamais',
    'forum.actions.backToTop': 'Retour en haut',
    'forum.poll.status.ended': 'Sondage terminé',
    'forum.poll.createdBy': 'Créé par',
    'forum.poll.uniqueVoters': 'Votants uniques',
    'forum.poll.goToPoll': 'Aller au sondage',
    'forum.actions.saveChanges': 'Enregistrer les modifications',
    'forum.actions.characters': 'caractères',
    'forum.migratedFromComments': 'Migré depuis les commentaires',
    'forum.migratedFromPollComments': 'Migré depuis les commentaires du sondage',
    'forum.userLevel': 'Niveau',
    'forum.anonymous': 'Anonyme',
    'forum.confirm.deleteReply': 'Êtes-vous sûr de vouloir supprimer cette réponse ?',
    'forum.alert.contentFlagged': 'Le contenu a été signalé pour examen',
    'forum.alert.imageUploadFailed': 'Échec du téléchargement de l\'image',
    'forum.alert.failedToPostReply': 'Échec de la publication de la réponse',
    'forum.alert.failedToCreatePost': 'Échec de la création du post',
    'forum.alert.failedToGetPresignedUrl': 'Échec de l\'obtention de l\'URL présignée',
    'forum.alert.failedToUploadToS3': 'Échec du téléchargement vers S3'
  };
  
  return frenchMap[key] || englishValue;
};

export const useTranslation = () => {
  const { data: session } = useSession();
  const [translations, setTranslations] = useState<{ [key: string]: TranslationValue }>(fallbackTranslations);
  const [language, setLanguage] = useState<Language>('English');
  const [isLoading, setIsLoading] = useState(false);

  // Get user's preferred language from session
  useEffect(() => {
    if (session?.user?.language) {
      setLanguage(session.user.language as Language);
    }
  }, [session]);

  // Load translations when language changes
  useEffect(() => {
    const loadLanguageTranslations = async () => {
      setIsLoading(true);
      try {
        const langTranslations = await loadTranslations(language);
        setTranslations(langTranslations);
      } catch (error) {
        console.error('Failed to load translations:', error);
        setTranslations(fallbackTranslations);
      } finally {
        setIsLoading(false);
      }
    };

    loadLanguageTranslations();
  }, [language]);

  const t = useCallback((key: string, params?: { [key: string]: string | number }): string => {
    const translation = translations[key];
    if (!translation) {
      return key;
    }

    let result = translation.value;

    // Replace parameters
    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        result = result.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
      });
    }

    return result;
  }, [translations]);

  return {
    t,
    language,
    setLanguage,
    isLoading
  };
};

export default useTranslation;

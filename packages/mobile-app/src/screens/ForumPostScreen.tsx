import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  Alert,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSession } from '../hooks/useSession';
import ForumBookmarkButton from '../components/ForumBookmarkButton';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import EmojiPicker from '../components/EmojiPicker';
import { useTheme } from '@/contexts/MobileThemeContext';


type RootStackParamList = {
  ForumPost: { id: string };
  PollForum: { pollNumber: string; pollTitle?: string };
};

type RouteProps = RouteProp<RootStackParamList, 'ForumPost' | 'PollForum'>;
type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'ForumPost' | 'PollForum'>;

interface Reply {
  id: string;
  content: string;
  createdAt: string;
  author?: {
    id: string;
    username: string;
  };
  parentReplyId?: string | null;
  replies?: Reply[];
}

interface ForumPost {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  author?: {
    id: string;
    username: string;
  };
  replies: Reply[];
}

export default function ForumPostScreen() {  const { colors } = useTheme();
  const { t } = useTranslation();

  const route = useRoute<RouteProps>();
  const navigation = useNavigation<NavigationProp>();
  const { data: session } = useSession();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [post, setPost] = useState<ForumPost | null>(null);
  const [pollTitle, setPollTitle] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [newReply, setNewReply] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Edit/Delete state
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editingPost, setEditingPost] = useState(false);
  const [editPostContent, setEditPostContent] = useState('');
  
  // Emoji picker state
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [activeInput, setActiveInput] = useState<'reply' | 'post' | null>(null);

  // Determine if this is a poll-specific forum or regular forum post
  const isPollForum = 'pollNumber' in route.params;
  const forumId = isPollForum ? route.params.pollNumber : route.params.id;

  // Helper function to check if content is within 5-minute edit window
  const isWithinEditWindow = (createdAt: string) => {
    const createdTime = new Date(createdAt).getTime();
    const now = new Date().getTime();
    const fiveMinutes = 5 * 60 * 1000; // 5 minutes in milliseconds
    return (now - createdTime) <= fiveMinutes;
  };

  // Emoji handling functions
  const handleEmojiSelect = (emoji: string) => {
    if (activeInput === 'reply') {
      setNewReply(prev => prev + emoji);
    } else if (activeInput === 'post') {
      setEditPostContent(prev => prev + emoji);
    }
  };

  const openEmojiPicker = (inputType: 'reply' | 'post') => {
    setActiveInput(inputType);
    setShowEmojiPicker(true);
  };

  // Recursive function to render nested replies
  const renderNestedReplies = (replies: Reply[], depth: number = 0) => {
    if (depth >= 3) return null; // Max 3 levels deep
    
    return replies.map((reply) => (
      <View key={reply.id} style={[styles.replyItem, { marginLeft: depth * 16, backgroundColor: colors.background.card }]}>
        {editingReplyId === reply.id ? (
          <View style={[styles.editContainer, { backgroundColor: colors.background.tertiary }]}>
            <TextInput
              style={[styles.editInput, { backgroundColor: colors.background.input, color: colors.text.primary }]}
              value={editContent}
              onChangeText={setEditContent}
              multiline
              placeholder={depth > 0 ? "Write a nested reply..." : "Edit reply content..."}
              placeholderTextColor={colors.text.tertiary}
            />
            <View style={styles.editActions}>
              <TouchableOpacity
                style={[styles.cancelButton, { backgroundColor: colors.background.tertiary, borderColor: colors.ui.border, borderWidth: 1 }]}
                onPress={() => {
                  setEditingReplyId(null);
                  setEditContent('');
                }}
              >
                <Text style={[styles.cancelButtonText, { color: colors.text.primary }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: colors.brand.primary }]}
                onPress={() => {
                  if (depth > 0) {
                    // This is a nested reply
                    handleSubmitNestedReply(reply.id);
                  } else {
                    // This is editing an existing reply
                    handleSaveEditReply(reply.id);
                  }
                }}
              >
                <Text style={[styles.saveButtonText, { color: colors.background.primary }]}>
                  {depth > 0 ? 'Reply' : 'Save'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <Text style={[styles.replyContent, { color: colors.text.secondary }]}>{reply.content}</Text>
            <View style={styles.replyMeta}>
              <Text style={[styles.replyMetaText, { color: colors.text.tertiary }]}>
                {reply.author?.username || t('forum.user')} •{' '}
                {new Date(reply.createdAt).toLocaleDateString()}
              </Text>
              {session?.user?.id === reply.author?.id && isWithinEditWindow(reply.createdAt) && (
                <View style={styles.replyActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
                    onPress={() => handleEditReply(reply.id)}
                  >
                    <Text style={[styles.actionButtonText, { color: colors.background.primary }]}>Edit</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.deleteButton, { backgroundColor: colors.status.error }]}
                    onPress={() => handleDeleteReply(reply.id)}
                  >
                    <Text style={[styles.deleteButtonText, { color: colors.background.primary }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
            {reply.replies && reply.replies.length > 0 && depth < 2 && (
              <View style={styles.nestedReplies}>
                {renderNestedReplies(reply.replies, depth + 1)}
              </View>
            )}
            {depth < 2 && (
              <TouchableOpacity
                style={[styles.nestedReplyButton, { backgroundColor: colors.background.tertiary }]}
                onPress={() => {
                  setEditingReplyId(reply.id);
                  setEditContent(reply.content);
                }}
              >
                <Text style={[styles.nestedReplyButtonText, { color: colors.brand.primary }]}>Reply</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    ));
  };

  const fetchPost = async () => {
    try {
      // Use unified forum endpoint which returns { poll, forumPost, userId }
      const apiUrl = `/api/forums/${forumId}`;
      const response = await fetch(apiUrl);

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(t('forum.error.mustBeLoggedIn'));
        }
        throw new Error(t('forum.error.failedToFetch'));
      }

      const data = await response.json();
      setPost(data.forumPost);
      setPollTitle(data.poll?.title);
    } catch (error) {
      console.error('Error fetching post:', error);
      setError(error instanceof Error ? error.message : t('forum.error.failedToFetch'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [forumId, isPollForum]);

  const handleSubmitReply = async () => {
    if (!newReply.trim() || !session || !post) return;

    setSubmitting(true);
    setError(null);
    try {
      const apiUrl = `/api/forums/${forumId}/reply`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newReply, forumPostId: post.id }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || t('forum.error.failedToSubmitReply'));
      }

      const data: Reply = await response.json();
      setPost((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          replies: [...prev.replies, data],
        };
      });
      setNewReply('');
    } catch (error) {
      console.error('Error submitting reply:', error);
      setError(error instanceof Error ? error.message : t('forum.error.failedToSubmitReply'));
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : t('forum.error.failedToSubmitReply'),
        [{ text: t('common.ok') }]
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Handle nested reply submission
  const handleSubmitNestedReply = async (parentReplyId: string) => {
    if (!editContent.trim() || !session || !post) return;

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/forums/${forumId}/replies/${parentReplyId}/nested`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: editContent.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || t('forum.error.failedToSubmitReply'));
      }

      const data: Reply = await response.json();
      setPost((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          replies: prev.replies.map((reply) => {
            if (reply.id === parentReplyId) {
              return {
                ...reply,
                replies: [...(reply.replies || []), data],
              };
            }
            return reply;
          }),
        };
      });
      setEditingReplyId(null);
      setEditContent('');
    } catch (error) {
      console.error('Error submitting nested reply:', error);
      setError(error instanceof Error ? error.message : t('forum.error.failedToSubmitReply'));
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : t('forum.error.failedToSubmitReply'),
        [{ text: t('common.ok') }]
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit reply
  const handleEditReply = (replyId: string) => {
    const reply = post?.replies.find((r) => r.id === replyId);
    if (reply) {
      setEditingReplyId(replyId);
      setEditContent(reply.content);
    }
  };

  // Handle save edit reply
  const handleSaveEditReply = async (replyId: string) => {
    if (!editContent.trim()) return;

    try {
      const response = await fetch(`/api/forums/${forumId}/reply/${replyId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editContent }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update reply');
      }

      const updatedReply = await response.json();
      setPost((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          replies: prev.replies.map((r) =>
            r.id === replyId ? updatedReply : r
          ),
        };
      });
      setEditingReplyId(null);
      setEditContent('');
    } catch (error) {
      console.error('Error updating reply:', error);
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : 'Failed to update reply',
        [{ text: t('common.ok') }]
      );
    }
  };

  // Handle delete reply
  const handleDeleteReply = async (replyId: string) => {
    Alert.alert(
      t('forum.confirm.deleteReply'),
      'Are you sure you want to delete this reply?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`/api/forums/${forumId}/reply/${replyId}`, {
                method: 'DELETE',
              });

              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete reply');
              }

              setPost((prev) => {
                if (!prev) return null;
                return {
                  ...prev,
                  replies: prev.replies.filter((r) => r.id !== replyId),
                };
              });
            } catch (error) {
              console.error('Error deleting reply:', error);
              Alert.alert(
                t('common.error'),
                error instanceof Error ? error.message : 'Failed to delete reply',
                [{ text: t('common.ok') }]
              );
            }
          },
        },
      ]
    );
  };

  // Handle edit post
  const handleEditPost = () => {
    if (post) {
      setEditingPost(true);
      setEditPostContent(post.content);
    }
  };

  // Handle save edit post
  const handleSaveEditPost = async () => {
    if (!editPostContent.trim() || !post) return;

    try {
      const response = await fetch(`/api/forums/${forumId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: editPostContent }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update post');
      }

      const updatedPost = await response.json();
      setPost(updatedPost);
      setEditingPost(false);
      setEditPostContent('');
    } catch (error) {
      console.error('Error updating post:', error);
      Alert.alert(
        t('common.error'),
        error instanceof Error ? error.message : 'Failed to update post',
        [{ text: t('common.ok') }]
      );
    }
  };

  // Handle delete post
  const handleDeletePost = async () => {
    Alert.alert(
      'Delete Post',
      'Are you sure you want to delete this post? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await fetch(`/api/forums/${forumId}`, {
                method: 'DELETE',
              });

              if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to delete post');
              }

              // Navigate back to forum list
              navigation.goBack();
            } catch (error) {
              console.error('Error deleting post:', error);
              Alert.alert(
                t('common.error'),
                error instanceof Error ? error.message : 'Failed to delete post',
                [{ text: t('common.ok') }]
              );
            }
          },
        },
      ]
    );
  };

  const handleShare = async () => {
    if (!post) return;

    try {
      const shareMessage = `Check out this discussion on "${pollTitle || post.title}"!\n\n${post.content}\n\nJoin the conversation on Trudat!`;

      const result = await Share.share({
        message: shareMessage,
        title: pollTitle || post.title,
      });

      if (result.action === Share.sharedAction) {
        if ((result as any).activityType) {
          console.log('Shared with activity type:', (result as any).activityType);
        } else {
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        console.log('Share dismissed');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background.primary }]}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: colors.text.secondary }]}>{error}</Text>
        {error.includes('logged in') && (
          <TouchableOpacity
            style={[styles.loginButton, { backgroundColor: colors.brand.primary }]}
            onPress={() => {}}
          >
            <Text style={[styles.loginButtonText, { color: colors.background.primary }]}>Sign In</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.errorContainer}>
        <Text style={[styles.errorText, { color: colors.text.secondary }]}>Forum not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background.primary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView style={styles.scrollView}>
        <View style={[styles.postContainer, { backgroundColor: colors.background.card }] }>
          <View style={styles.postHeader}>
            <Text style={[styles.postTitle, { color: colors.text.primary }]}>{pollTitle || post.title}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <ForumBookmarkButton forumId={forumId} size={22} />
              <TouchableOpacity
                style={[styles.shareButton, { backgroundColor: colors.brand.primary }]}
                onPress={handleShare}
              >
                <Text style={[styles.shareButtonText, { color: colors.background.primary }]}>Share</Text>
              </TouchableOpacity>
            </View>
          </View>
          {editingPost ? (
            <View style={[styles.editContainer, { backgroundColor: colors.background.tertiary }]}>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.editInput, { backgroundColor: colors.background.input, color: colors.text.primary }]}
                  value={editPostContent}
                  onChangeText={setEditPostContent}
                  multiline
                  placeholder="Edit post content..."
                  placeholderTextColor={colors.text.tertiary}
                />
                <TouchableOpacity
                  style={[styles.emojiButton, { backgroundColor: colors.background.input, borderColor: colors.ui.border }]}
                  onPress={() => openEmojiPicker('post')}
                >
                  <Text style={styles.emojiButtonText}>😊</Text>
                </TouchableOpacity>
              </View>
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={[styles.cancelButton, { backgroundColor: colors.background.tertiary, borderColor: colors.ui.border, borderWidth: 1 }]}
                  onPress={() => {
                    setEditingPost(false);
                    setEditPostContent('');
                  }}
                >
                  <Text style={[styles.cancelButtonText, { color: colors.text.primary }]}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveButton, { backgroundColor: colors.brand.primary }]}
                  onPress={handleSaveEditPost}
                >
                  <Text style={[styles.saveButtonText, { color: colors.background.primary }]}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <>
              <Text style={[styles.postContent, { color: colors.text.secondary }]}>{post.content}</Text>
              <View style={styles.postMeta}>
                <Text style={[styles.postMetaText, { color: colors.text.tertiary }]}>
                  {t('forum.postedBy')} {post.author?.username || t('forum.user')} •{' '}
                  {new Date(post.createdAt).toLocaleDateString()}
                </Text>
                {session?.user?.id === post.author?.id && isWithinEditWindow(post.createdAt) && (
                  <View style={styles.postActions}>
                    <TouchableOpacity
                      style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
                      onPress={handleEditPost}
                    >
                      <Text style={[styles.actionButtonText, { color: colors.background.primary }]}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.deleteButton, { backgroundColor: colors.status.error }]}
                      onPress={handleDeletePost}
                    >
                      <Text style={[styles.deleteButtonText, { color: colors.background.primary }]}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </>
          )}
        </View>

        <View style={styles.repliesContainer}>
          <Text style={[styles.repliesTitle, { color: colors.text.primary }]}>Replies</Text>
          {error && (
            <View style={styles.errorContainer}>
              <Text style={[styles.errorText, { color: colors.text.secondary }]}>{error}</Text>
            </View>
          )}
          {renderNestedReplies(post.replies)}
        </View>
      </ScrollView>

      {session && (
        <View style={[styles.inputContainer, { backgroundColor: colors.background.card, borderTopColor: colors.ui.border }] }>
          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.input,
                { backgroundColor: colors.background.input, color: colors.text.primary },
                error ? styles.inputError : null
              ]}
              placeholder="Write a reply..."
              value={newReply}
              onChangeText={(text) => {
                setNewReply(text);
                setError(null);
              }}
              multiline
              placeholderTextColor={colors.text.tertiary}
            />
            <TouchableOpacity
              style={[styles.emojiButton, { backgroundColor: colors.background.input, borderColor: colors.ui.border }]}
              onPress={() => openEmojiPicker('reply')}
            >
              <Text style={styles.emojiButtonText}>😊</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: colors.brand.primary },
              (!newReply.trim() || submitting) && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmitReply}
            disabled={!newReply.trim() || submitting}
          >
            <Text style={[styles.submitButtonText, { color: colors.background.primary }]}>
              {submitting ? t('forum.actions.sending') : t('forum.actions.reply')}
            </Text>
          </TouchableOpacity>
        </View>
      )}
      
      {/* Emoji Picker */}
      <EmojiPicker
        visible={showEmojiPicker}
        onClose={() => setShowEmojiPicker(false)}
        onEmojiSelect={handleEmojiSelect}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
  },
  postContainer: {
    padding: 16,
    margin: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  postTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  postContent: {
    fontSize: 16,
    marginBottom: 16,
    lineHeight: 24,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postMetaText: {
    fontSize: 14,
  },
  repliesContainer: {
    padding: 16,
  },
  repliesTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  replyItem: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  replyContent: {
    fontSize: 16,
    marginBottom: 8,
    lineHeight: 24,
  },
  replyMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  replyMetaText: {
    fontSize: 14,
  },
  inputContainer: {
    padding: 16,
    borderTopWidth: 1,
  },
  input: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  shareButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  shareButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  inputError: {
    borderWidth: 1,
  },
  loginButton: {
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  // New styles for edit/delete functionality
  editContainer: {
    borderRadius: 8,
    padding: 12,
    marginTop: 12,
    marginBottom: 12,
  },
  editInput: {
    borderRadius: 6,
    padding: 10,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  cancelButton: {
    padding: 10,
    borderRadius: 6,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    padding: 10,
    borderRadius: 6,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  postActions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  replyActions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  // Emoji picker styles
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  emojiButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  emojiButtonText: {
    fontSize: 20,
  },
  // Nested reply styles
  nestedReplies: {
    marginTop: 12,
  },
  nestedReplyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  nestedReplyButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
}); 
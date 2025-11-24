import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, ActivityIndicator, StyleSheet, RefreshControl, Animated, Alert } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useSession } from '@/hooks/useSession';
import { Ionicons } from '@expo/vector-icons';
import type { Comment } from '@/types/poll';
import * as Haptics from 'expo-haptics';
import { BottomSheetModal, BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView, Swipeable, LongPressGestureHandler, State } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';

interface CommentsProps {
  pollNumber: string;
  hasForum?: boolean;
  forumCreatedAt?: string;
  isReadOnly?: boolean;
}

export default function Comments({ 
  pollNumber, 
  hasForum = false, 
  forumCreatedAt,
  isReadOnly = false 
}: CommentsProps) {
  const { colors } = useTheme();
  const { session } = useSession();
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [replyText, setReplyText] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedComment, setSelectedComment] = useState<Comment | null>(null);
  const [totalComments, setTotalComments] = useState(0);

  const bottomSheetModalRef = React.useRef<BottomSheetModal>(null);
  const navigation = useNavigation();

  useEffect(() => {
    fetchComments();
  }, [pollNumber]);

  const fetchComments = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(`/api/comments/${pollNumber}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch comments');
      }
      
      const data = await response.json();
      setComments(data.comments);
      setTotalComments(data.total);
    } catch (error) {
      console.error('Error fetching comments:', error);
      Alert.alert('Error', 'Failed to fetch comments');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchComments();
    setRefreshing(false);
  };

  const handleSubmitComment = async () => {
    if (!newComment.trim() || !session || isReadOnly) {
      if (isReadOnly) {
        Alert.alert(
          'Comments Read-Only',
          'Comments are now read-only. Please use the forum for new comments.',
          [{ text: 'OK' }]
        );
      }
      return;
    }

    try {
      setIsSubmitting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const response = await fetch(`/api/comments/${pollNumber}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: newComment }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403 && errorData.hasForum) {
          Alert.alert(
            'Comments Read-Only',
            'Comments are now read-only. Please use the forum for new comments.',
            [{ text: 'OK' }]
          );
          return;
        }
        throw new Error('Failed to post comment');
      }

      const comment = await response.json();
      setComments([comment, ...comments]);
      setNewComment('');
      setTotalComments(prev => prev + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error posting comment:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitReply = async (parentCommentId: string) => {
          if (!replyText.trim() || !session || isReadOnly) {
        if (isReadOnly) {
          Alert.alert(
            'Comments Read-Only',
            'Comments are now read-only. Please use the forum for new comments.',
            [{ text: 'OK' }]
          );
        }
        return;
      }

    try {
      setIsSubmitting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const response = await fetch(`/api/comments/${pollNumber}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          content: replyText,
          parentId: parentCommentId 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403 && errorData.hasForum) {
          Alert.alert(
            'Comments Read-Only',
            'Comments are now read-only. Please use the forum for new comments.',
            [{ text: 'OK' }]
          );
          return;
        }
        throw new Error('Failed to post reply');
      }

      const reply = await response.json();
      setComments(comments.map(comment => 
        comment.id === parentCommentId 
          ? { ...comment, replies: [...(comment.replies || []), reply] }
          : comment
      ));
      setReplyText('');
      setReplyingTo(null);
      setTotalComments(prev => prev + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error posting reply:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLike = async (commentId: string) => {
    if (!session) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}/like`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to like comment');
      }

      setComments(comments.map(comment =>
        comment.id === commentId
          ? { ...comment, likes: comment.likes + 1 }
          : comment
      ));
    } catch (error) {
      console.error('Error liking comment:', error);
    }
  };

  const handleDislike = async (commentId: string) => {
    if (!session) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const response = await fetch(`/api/polls/${pollNumber}/comments/${commentId}/dislike`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to dislike comment');
      }

      setComments(comments.map(comment =>
        comment.id === commentId
          ? { ...comment, dislikes: comment.dislikes + 1 }
          : comment
      ));
    } catch (error) {
      console.error('Error disliking comment:', error);
    }
  };

  const handlePresentModal = (comment: Comment) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedComment(comment);
    bottomSheetModalRef.current?.present();
  };

  const handleDismissModal = () => {
    bottomSheetModalRef.current?.dismiss();
    setSelectedComment(null);
  };

  const handleReportComment = async () => {
    if (!selectedComment) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      const response = await fetch('/api/content/report', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'comment',
          contentId: selectedComment.id,
          reason: 'Reported by user'
        }),
      });

      if (!response.ok) {
        let errorMessage = 'Failed to report comment';
        try {
          const errorData = await response.json();
          if (errorData?.error) {
            errorMessage = errorData.error;
          }
        } catch (e) {
          // Use default error message
        }
        throw new Error(errorMessage);
      }

      handleDismissModal();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Success', 'Comment reported successfully');
    } catch (error) {
      console.error('Error reporting comment:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to report comment'
      );
    }
  };

  const handleEditComment = async (commentId: string) => {
    if (!editText.trim() || !session || isReadOnly) {
      if (isReadOnly) {
        Alert.alert(
          'Comments Read-Only',
          'Comments are now read-only and cannot be edited.',
          [{ text: 'OK' }]
        );
      }
      return;
    }

    try {
      setIsSubmitting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const response = await fetch(`/api/comments/${pollNumber}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          commentId,
          content: editText 
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403 && errorData.hasForum) {
          Alert.alert(
            'Comments Read-Only',
            'Comments are now read-only and cannot be edited.',
            [{ text: 'OK' }]
          );
          return;
        }
        throw new Error('Failed to edit comment');
      }

      const updatedComment = await response.json();
      setComments(comments.map(comment =>
        comment.id === commentId ? updatedComment : comment
      ));
      setEditText('');
      setEditingComment(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error editing comment:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (isReadOnly) {
      Alert.alert(
        'Comments Read-Only',
        'Comments are now read-only and cannot be deleted.',
        [{ text: 'OK' }]
      );
      return;
    }

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const response = await fetch(`/api/comments/${pollNumber}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ commentId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 403 && errorData.hasForum) {
          Alert.alert(
            'Comments Read-Only',
            'Comments are now read-only and cannot be deleted.',
            [{ text: 'OK' }]
          );
          return;
        }
        throw new Error('Failed to delete comment');
      }

      setComments(comments.filter(comment => comment.id !== commentId));
      setTotalComments(prev => prev - 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      console.error('Error deleting comment:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleAccessForum = () => {
    if (hasForum && forumCreatedAt) {
      navigation.navigate('ForumPost' as never, { 
        pollNumber,
        forumCreatedAt 
      } as never);
    }
  };

  const handle3xPlayStarClick = (username: string) => {
    navigation.navigate('Search' as never, { 
      query: `user:${username}` 
    } as never);
  };

  const handleLongPress = (comment: Comment) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedComment(comment);
    bottomSheetModalRef.current?.present();
  };

  const swipeableRefs = React.useRef<Map<string, any>>(new Map());

  const renderRightActions = (comment: Comment) => {
    if (isReadOnly) return null;

    return (
      <View style={styles.rightActions}>
        {session?.user?.id === comment.userId && (
          <>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.brand.primary }]}
              onPress={() => {
                setEditingComment(comment.id);
                setEditText(comment.text);
                swipeableRefs.current.get(comment.id)?.close();
              }}
            >
              <Ionicons name="help-circle" size={20} color={colors.text.inverse} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.ui.destructive }]}
              onPress={() => {
                Alert.alert(
                  'Delete Comment',
                  'Are you sure you want to delete this comment?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Delete', onPress: () => handleDeleteComment(comment.id) }
                  ]
                );
                swipeableRefs.current.get(comment.id)?.close();
              }}
            >
              <Ionicons name="trash" size={20} color={colors.text.inverse} />
            </TouchableOpacity>
          </>
        )}
      </View>
    );
  };

  const renderComment = ({ item: comment }: { item: Comment }) => {
    const isEditing = editingComment === comment.id;

    return (
      <LongPressGestureHandler
        onHandlerStateChange={({ nativeEvent }) => {
          if (nativeEvent.state === State.ACTIVE) {
            runOnJS(handleLongPress)(comment);
          }
        }}
      >
        <View>
          <Swipeable
            ref={(ref) => {
              if (ref) {
                swipeableRefs.current.set(comment.id, ref);
              }
            }}
            renderRightActions={() => renderRightActions(comment)}
            rightThreshold={40}
            enabled={!isReadOnly}
          >
            <Animated.View style={[styles.commentContainer, { backgroundColor: colors.background.secondary }]}>
              <View style={styles.commentHeader}>
                <View style={styles.userInfo}>
                  <View style={styles.usernameContainer}>
                    <Text style={[styles.username, { color: colors.text.primary }]}>
                      {comment.user.username}
                    </Text>
                    {comment.user.threeXThreeStarPlay && (
                      <TouchableOpacity
                        onPress={() => handle3xPlayStarClick(comment.user.username)}
                        style={styles.starButton}
                      >
                        <Ionicons name="star" size={16} color="#FFD700" fill="#FFD700" />
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={[styles.userLevel, { backgroundColor: colors.brand.primary }]}>
                    <Text style={[styles.userLevelText, { color: colors.text.inverse }]}>
                      {comment.user.userLevel}
                    </Text>
                  </View>
                </View>
                <View style={styles.headerActions}>
                  <Text style={[styles.timestamp, { color: colors.text.secondary }]}>
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </Text>
                  {!isReadOnly && (
                    <TouchableOpacity
                      style={styles.moreButton}
                      onPress={() => handlePresentModal(comment)}
                    >
                      <Ionicons name="ellipsis-vertical" size={20} color={colors.text.secondary} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {isEditing ? (
                <View style={styles.editContainer}>
                  <TextInput
                    style={[styles.editInput, { 
                      backgroundColor: colors.background.primary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border
                    }]}
                    value={editText}
                    onChangeText={setEditText}
                    multiline
                  />
                  <View style={styles.editActions}>
                    <TouchableOpacity
                      style={[styles.editButton, { backgroundColor: colors.ui.border }]}
                      onPress={() => {
                        setEditingComment(null);
                        setEditText('');
                      }}
                    >
                      <Text style={[styles.editButtonText, { color: colors.text.primary }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.editButton, { backgroundColor: colors.brand.primary }]}
                      onPress={() => handleEditComment(comment.id)}
                      disabled={isSubmitting || !editText.trim()}
                    >
                      <Text style={[styles.editButtonText, { color: colors.text.inverse }]}>Save</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <Text style={[styles.commentText, { color: colors.text.primary }]}>
                  {comment.text}
                </Text>
              )}

              <View style={styles.commentActions}>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleLike(comment.id)}
                >
                  <Ionicons name="thumbs-up" size={16} color={colors.text.secondary} />
                  <Text style={[styles.actionText, { color: colors.text.secondary }]}>
                    {comment.likes}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={styles.actionButton}
                  onPress={() => handleDislike(comment.id)}
                >
                  <Ionicons name="thumbs-down" size={16} color={colors.text.secondary} />
                  <Text style={[styles.actionText, { color: colors.text.secondary }]}>
                    {comment.dislikes}
                  </Text>
                </TouchableOpacity>
                {!isReadOnly && (
                  <TouchableOpacity 
                    style={styles.actionButton}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setReplyingTo(comment.id);
                    }}
                  >
                    <Ionicons name="return-up-back" size={16} color={colors.text.secondary} />
                    <Text style={[styles.actionText, { color: colors.text.secondary }]}>
                      Reply
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              {replyingTo === comment.id && !isReadOnly && (
                <View style={styles.replyContainer}>
                  <TextInput
                    style={[styles.replyInput, { 
                      backgroundColor: colors.background.primary,
                      color: colors.text.primary,
                      borderColor: colors.ui.border
                    }]}
                    placeholder="Write a reply..."
                    placeholderTextColor={colors.text.secondary}
                    value={replyText}
                    onChangeText={setReplyText}
                    multiline
                  />
                  <View style={styles.replyActions}>
                    <TouchableOpacity
                      style={[styles.replyButton, { backgroundColor: colors.ui.border }]}
                      onPress={() => {
                        setReplyingTo(null);
                        setReplyText('');
                      }}
                    >
                      <Text style={[styles.replyButtonText, { color: colors.text.primary }]}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.replyButton, { backgroundColor: colors.brand.primary }]}
                      onPress={() => handleSubmitReply(comment.id)}
                      disabled={isSubmitting || !replyText.trim()}
                    >
                      <Text style={[styles.replyButtonText, { color: colors.text.inverse }]}>Reply</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {comment.replies && comment.replies.length > 0 && (
                <View style={styles.repliesContainer}>
                  {comment.replies.map(reply => (
                    <View key={reply.id} style={[styles.replyContainer, { backgroundColor: colors.background.primary }]}>
                      <View style={styles.replyHeader}>
                        <View style={styles.replyUsernameContainer}>
                          <Text style={[styles.replyUsername, { color: colors.text.primary }]}>
                            {reply.user.username}
                          </Text>
                          {reply.user.threeXThreeStarPlay && (
                            <TouchableOpacity
                              onPress={() => handle3xPlayStarClick(reply.user.username)}
                              style={styles.starButton}
                            >
                              <Ionicons name="star" size={14} color="#FFD700" fill="#FFD700" />
                            </TouchableOpacity>
                          )}
                        </View>
                        <Text style={[styles.replyTimestamp, { color: colors.text.secondary }]}>
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text style={[styles.replyText, { color: colors.text.primary }]}>
                        {reply.text}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </Animated.View>
          </Swipeable>
        </View>
      </LongPressGestureHandler>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.brand.primary} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <View style={styles.container}>
          {/* Forum Notice */}
          {hasForum && (
            <View style={[styles.forumNotice, { backgroundColor: colors.brand.primary + '20' }]}>
              <View style={styles.forumNoticeContent}>
                <Ionicons name="lock-closed" size={20} color={colors.brand.primary} />
                <View style={styles.forumNoticeText}>
                  <Text style={[styles.forumNoticeTitle, { color: colors.brand.primary }]}>
                    Forum Created
                  </Text>
                  <Text style={[styles.forumNoticeDescription, { color: colors.text.secondary }]}>
                    Comments are now read-only. Continue the discussion in the dedicated forum.
                    {forumCreatedAt && (
                      <Text style={[styles.forumNoticeDate, { color: colors.text.secondary }]}>
                        {'\n'}Forum created on {new Date(forumCreatedAt).toLocaleDateString()}
                      </Text>
                    )}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.forumAccessButton, { backgroundColor: colors.brand.primary }]}
                onPress={handleAccessForum}
                disabled={!session}
              >
                <Ionicons name="open" size={16} color={colors.text.inverse} />
                <Text style={[styles.forumAccessButtonText, { color: colors.text.inverse }]}>
                  {session ? 'Comment in Forum' : 'Login to Access Forum'}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.header}>
            <Ionicons name="chatbubble" size={24} color={colors.text.primary} />
            <Text style={[styles.title, { color: colors.text.primary }]}>
              Comments ({totalComments})
            </Text>
            {hasForum && (
              <View style={styles.readOnlyBadge}>
                <Ionicons name="lock-closed" size={12} color={colors.text.secondary} />
                <Text style={[styles.readOnlyText, { color: colors.text.secondary }]}>Read Only</Text>
              </View>
            )}
          </View>

          {/* Comment Input - Only show if no forum exists */}
          {!hasForum && session && (
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, { 
                  backgroundColor: colors.background.secondary,
                  color: colors.text.primary,
                  borderColor: colors.ui.border
                }]}
                placeholder="Add a comment..."
                placeholderTextColor={colors.text.secondary}
                value={newComment}
                onChangeText={setNewComment}
                multiline
              />
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: colors.brand.primary }]}
                onPress={handleSubmitComment}
                disabled={isSubmitting || !newComment.trim()}
              >
                <Ionicons name="send" size={20} color={colors.text.inverse} />
              </TouchableOpacity>
            </View>
          )}

          {/* Login Prompt */}
          {!session && !hasForum && (
            <View style={[styles.loginPrompt, { backgroundColor: colors.background.secondary }]}>
                                <Text style={[styles.loginPromptText, { color: colors.text.secondary }]}>
                    Sign in to join the forum
                  </Text>
            </View>
          )}

          <FlatList
            data={comments}
            renderItem={renderComment}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.commentsList}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.brand.primary}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={[styles.emptyText, { color: colors.text.secondary }]}>
                  {hasForum ? 'Comments have been moved to the forum.' : 'No comments yet. Be the first to comment!'}
                </Text>
                {hasForum && (
                  <TouchableOpacity
                    style={[styles.forumAccessButton, { backgroundColor: colors.brand.primary }]}
                    onPress={handleAccessForum}
                    disabled={!session}
                  >
                    <Ionicons name="open" size={16} color={colors.text.inverse} />
                    <Text style={[styles.forumAccessButtonText, { color: colors.text.inverse }]}>
                      {session ? 'View Forum' : 'Login to View Forum'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            }
          />

          <BottomSheetModal
            ref={bottomSheetModalRef}
            index={0}
            snapPoints={['25%']}
            backgroundStyle={{ backgroundColor: colors.background.primary }}
          >
            <View style={styles.bottomSheetContent}>
              <TouchableOpacity
                style={styles.bottomSheetItem}
                onPress={handleReportComment}
              >
                <Ionicons name="help-circle" size={20} color={colors.text.primary} />
                <Text style={[styles.bottomSheetText, { color: colors.text.primary }]}>Report</Text>
              </TouchableOpacity>
            </View>
          </BottomSheetModal>
        </View>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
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
  forumNotice: {
    margin: 16,
    borderRadius: 12,
    padding: 16,
  },
  forumNoticeContent: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  forumNoticeText: {
    flex: 1,
    marginLeft: 12,
  },
  forumNoticeTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  forumNoticeDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  forumNoticeDate: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  forumAccessButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
  },
  forumAccessButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  readOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 'auto',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  readOnlyText: {
    fontSize: 12,
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 40,
  },
  submitButton: {
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginPrompt: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  loginPromptText: {
    fontSize: 14,
  },
  commentsList: {
    paddingHorizontal: 16,
  },
  commentContainer: {
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  usernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  userLevel: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  userLevelText: {
    fontSize: 10,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: 12,
    marginRight: 8,
  },
  moreButton: {
    padding: 4,
  },
  commentText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  commentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 12,
  },
  replyContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  replyInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    minHeight: 60,
  },
  replyActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  replyButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  replyButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  repliesContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  replyContainer: {
    marginBottom: 8,
    padding: 12,
    borderRadius: 8,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  replyUsernameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  replyUsername: {
    fontSize: 12,
    fontWeight: '600',
  },
  replyTimestamp: {
    fontSize: 10,
  },
  replyText: {
    fontSize: 12,
    lineHeight: 16,
  },
  editContainer: {
    marginBottom: 12,
  },
  editInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    minHeight: 60,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  editButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  actionButton: {
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomSheetContent: {
    padding: 16,
  },
  bottomSheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  bottomSheetText: {
    fontSize: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  starButton: {
    padding: 4,
  },
}); 
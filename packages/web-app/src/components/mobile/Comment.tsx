import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, TextInput, Modal } from 'react-native';
import { FiPlay } from 'react-icons/fi';
import { useTranslation } from '@/contexts/TranslationContext';
import UserPollsDisplay from './UserPollsDisplay';
import { Star, Smile } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

const MAX_COMMENT_LENGTH = 340;

const EMOJI_SET = [
  { emoji: '😊', label: 'Happy' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😡', label: 'Angry' },
  { emoji: '👍', label: 'Thumbs Up' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '🎉', label: 'Celebrate' },
  { emoji: '🙏', label: 'Pray' },
  { emoji: '🤔', label: 'Thinking' },
  { emoji: '👏', label: 'Clap' },
  { emoji: '🔥', label: 'Fire' }
];

interface CommentProps {
  id: string;
  text: string;
  author: {
    id: string;
    name: string;
    image?: string;
    activePollsCount: number;
    qualifiesFor3x3?: boolean;
  };
  createdAt: string;
  onShowUserPolls: (userId: string) => void;
  onReply?: (commentId: string, text: string) => void;
  isReply?: boolean;
}

export default function Comment({
  id,
  text,
  author,
  createdAt,
  onShowUserPolls,
  onReply,
  isReply = false,
}: CommentProps) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [showUserPolls, setShowUserPolls] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handlePlayIconPress = () => {
    setShowUserPolls(true);
    onShowUserPolls(author.id);
  };

  const handleStarPress = () => {
    if (author.qualifiesFor3x3) {
      navigation.navigate('Search', { query: author.name });
    }
  };

  const handleReply = () => {
    if (replyText.trim() && onReply) {
      onReply(id, replyText);
      setReplyText('');
      setIsReplying(false);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setReplyText(prev => {
      const newText = prev + emoji;
      return newText.length <= MAX_COMMENT_LENGTH ? newText : prev;
    });
    setShowEmojiPicker(false);
  };

  return (
    <View className="p-4 border-b border-gray-200">
      <View className="flex-row items-center">
        {author.image ? (
          <Image
            source={{ uri: author.image }}
            className="w-8 h-8 rounded-full mr-2"
          />
        ) : (
          <View className="w-8 h-8 rounded-full bg-gray-300 mr-2" />
        )}
        <Text className="font-medium">{author.name}</Text>
        {author.activePollsCount > 5 && (
          <TouchableOpacity
            onPress={handlePlayIconPress}
            className="ml-2"
          >
            <FiPlay size={16} color="#0000ff" />
          </TouchableOpacity>
        )}
        {author.qualifiesFor3x3 && (
          <TouchableOpacity
            onPress={handleStarPress}
            className="ml-2"
          >
            <Star size={16} color="#fbbf24" fill="#fbbf24" />
          </TouchableOpacity>
        )}
      </View>
      <Text className="mt-2 text-gray-600">{text}</Text>
      <Text className="mt-2 text-sm text-gray-400">
        {new Date(createdAt).toLocaleDateString()}
      </Text>

      {!isReply && onReply && (
        <View className="mt-2">
          {!isReplying ? (
            <TouchableOpacity
              onPress={() => setIsReplying(true)}
              className="flex-row items-center"
            >
              <Text className="text-blue-500">Reply</Text>
            </TouchableOpacity>
          ) : (
            <View className="mt-2">
              <View className="relative">
                <TextInput
                  value={replyText}
                  onChangeText={(value) => {
                    if (value.length <= MAX_COMMENT_LENGTH) {
                      setReplyText(value);
                    }
                  }}
                  onSubmitEditing={handleReply}
                  returnKeyType="send"
                  placeholder="Write a reply..."
                  multiline
                  className="border border-gray-300 rounded-lg p-2 min-h-[80px]"
                  maxLength={MAX_COMMENT_LENGTH}
                />
                <TouchableOpacity
                  onPress={() => setShowEmojiPicker(true)}
                  className="absolute right-2 top-2"
                >
                  <Smile size={20} color="#666" />
                </TouchableOpacity>
              </View>
              <View className="flex-row justify-between items-center mt-2">
                <Text className="text-sm text-gray-500">
                  {replyText.length}/{MAX_COMMENT_LENGTH}
                </Text>
                <View className="flex-row space-x-2">
                  <TouchableOpacity
                    onPress={() => {
                      setIsReplying(false);
                      setReplyText('');
                    }}
                    className="px-3 py-1 rounded-lg bg-gray-200"
                  >
                    <Text className="text-gray-600">Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleReply}
                    disabled={!replyText.trim()}
                    className={`px-3 py-1 rounded-lg ${
                      replyText.trim() ? 'bg-blue-500' : 'bg-gray-300'
                    }`}
                  >
                    <Text className="text-white">Reply</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Emoji Picker Modal */}
      <Modal
        visible={showEmojiPicker}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEmojiPicker(false)}
      >
        <TouchableOpacity
          className="flex-1 bg-black/50"
          activeOpacity={1}
          onPress={() => setShowEmojiPicker(false)}
        >
          <View className="flex-1 justify-end">
            <View className="bg-white rounded-t-xl p-4">
              <View className="flex-row justify-between items-center mb-4">
                <Text className="text-lg font-semibold">Select Emoji</Text>
                <TouchableOpacity onPress={() => setShowEmojiPicker(false)}>
                  <Text className="text-blue-500">Done</Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row flex-wrap justify-between">
                {EMOJI_SET.map(({ emoji, label }) => (
                  <TouchableOpacity
                    key={emoji}
                    onPress={() => handleEmojiSelect(emoji)}
                    className="w-1/5 aspect-square items-center justify-center"
                  >
                    <Text className="text-2xl">{emoji}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {showUserPolls && (
        <View className="mt-4">
          <UserPollsDisplay userId={author.id} />
        </View>
      )}
    </View>
  );
} 
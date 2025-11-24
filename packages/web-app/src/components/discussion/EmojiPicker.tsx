import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { FiX } from 'react-icons/fi';

// Curated list of most commonly used emojis
const COMMON_EMOJIS = [
  '😀', '😊', '😂', '🤣', '😆', '😅', '❤️', '👍', '🎉', '🙏',
  '👏', '🔥', '🔥🔥', '🔥🔥🔥', '✨', '😍', '🥰', '😎', '🤔',
  '😢', '😡', '😴', '🤗', '🤓', '😇', '👋', '💪', '🤝', '👀',
  '💯', '✅', '❌', '⚠️', '💡', '🎯', '📚', '💻', '📱', '🎮',
  '🎵', '🎨', '⚡️', '🌈', '🌞', '🌙'
];

// Emoji color variations
const EMOJI_COLORS = [
  { name: 'Default', value: '' },
  { name: 'Black', value: '🖤' },
  { name: 'Brown', value: '🤎' },
];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose }) => {
  const { theme } = useTheme();
  const [selectedColor, setSelectedColor] = React.useState('');

  const handleEmojiSelect = (emoji: string) => {
    if (selectedColor) {
      // Replace the emoji's color with the selected color
      const colorEmoji = emoji.replace(/[❤️💙💚💛💜🧡🖤]/, selectedColor);
      onSelect(colorEmoji);
    } else {
      onSelect(emoji);
    }
    onClose();
  };

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div className={`w-full max-w-lg rounded-t-2xl p-4 ${
        isDark ? 'bg-[#2A2A2A]' : 'bg-white'
      }`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`text-lg font-semibold ${
            isDark ? 'text-white' : 'text-gray-900'
          }`}>
            Choose Emoji
          </h3>
          <button
            onClick={onClose}
            className={`p-2 rounded-full hover:bg-opacity-10 ${
              isDark ? 'hover:bg-white' : 'hover:bg-black'
            }`}
          >
            <FiX className={`w-5 h-5 ${
              isDark ? 'text-white' : 'text-gray-900'
            }`} />
          </button>
        </div>

        <div className="mb-4">
          <h4 className={`text-sm font-medium mb-2 ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Color
          </h4>
          <div className="flex space-x-2 overflow-x-auto pb-2">
            {EMOJI_COLORS.map((color) => (
              <button
                key={color.name}
                onClick={() => setSelectedColor(color.value)}
                className={`flex flex-col items-center p-2 rounded-lg transition-colors ${
                  selectedColor === color.value
                    ? 'bg-primary text-white'
                    : isDark
                    ? 'hover:bg-white/10'
                    : 'hover:bg-gray-100'
                }`}
              >
                <span className="text-2xl mb-1">{color.value || '⚪️'}</span>
                <span className={`text-xs ${
                  isDark ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  {color.name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h4 className={`text-sm font-medium mb-2 ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Emojis
          </h4>
          <div className="grid grid-cols-6 gap-2 max-h-[300px] overflow-y-auto">
            {COMMON_EMOJIS.map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleEmojiSelect(emoji)}
                className={`p-2 rounded-lg text-2xl transition-colors ${
                  isDark
                    ? 'hover:bg-white/10'
                    : 'hover:bg-gray-100'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}; 
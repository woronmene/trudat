import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

export function ThemeSwitcher() {
  const { currentTheme, setTheme } = useTheme();

  return (
    <div className="flex items-center space-x-4">
      <button
        onClick={() => setTheme('dark')}
        className={`px-4 py-2 rounded-md ${
          currentTheme === 'dark'
            ? 'bg-brand-primary text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        Dark
      </button>
      <button
        onClick={() => setTheme('light')}
        className={`px-4 py-2 rounded-md ${
          currentTheme === 'light'
            ? 'bg-brand-primary text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        Light
      </button>
      <button
        onClick={() => setTheme('rainbow')}
        className={`px-4 py-2 rounded-md ${
          currentTheme === 'rainbow'
            ? 'bg-brand-primary text-white'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
        }`}
      >
        Rainbow
      </button>
    </div>
  );
} 
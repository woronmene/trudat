import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSession } from '@/hooks/useSession';

type ThemeType = 'dark' | 'light' | 'rainbow';

interface ThemeColors {
  background: {
    primary: string;
    secondary: string;
    tertiary: string;
    card: string;
    input: string;
    overlay: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    muted: string;
    inverse: string;
  };
  ui: {
    border: string;
    borderHover: string;
    divider: string;
    shadow: string;
  };
  brand: {
    primary: string;
    secondary: string;
    accent: string;
  };
  status: {
    success: string;
    error: string;
    warning: string;
    info: string;
  };
  // Additional color properties for compatibility
  success: string;
  error: string;
  warning: string;
  primary: string;
  secondary: string;
  tertiary: string;
  muted: string;
  inverse: string;
  border: string;
  borderHover: string;
  divider: string;
  shadow: string;
  disabled: string;
  destructive: string;
  currentTheme: string;
  interactive: {
    button: {
      primary: string;
      secondary: string;
      outline: string;
      ghost: string;
      destructive: string;
    };
    hover: {
      primary: string;
      secondary: string;
      card: string;
    };
  };
  userLevel: {
    bronze: string;
    silver: string;
    gold: string;
    platinum: string;
  };
}

const themes: Record<ThemeType, ThemeColors> = {
  dark: {
    background: {
      primary: '#1A1C23',      // Main page background
      secondary: '#2A2A2A',     // Secondary containers
      tertiary: '#3A3A3A',      // Input fields, search bars, dropdowns
      card: '#1A1A1A',          // Card backgrounds (same as header/footer)
      input: '#3A3A3A',         // Input field backgrounds
      overlay: '#1A1A1A',       // Modal overlays, dropdowns
    },
    text: {
      primary: '#FFFFFF',       // Main text, headings
      secondary: '#9BB3BF',     // Secondary text, descriptions
      tertiary: '#9CA3AF',      // Tertiary text, metadata
      muted: '#6B7280',         // Muted text, placeholders
      inverse: '#000000',       // Text on light backgrounds
    },
    ui: {
      border: '#333333',        // Main borders
      borderHover: '#4A4A4A',   // Border on hover
      divider: '#272727',       // Subtle dividers
      shadow: 'rgba(0, 0, 0, 0.3)', // Shadows
    },
    brand: {
      primary: '#4A90E2',       // Primary brand color
      secondary: '#8FAADC',     // Secondary brand color
      accent: '#6366F1',        // Accent color
    },
    status: {
      success: '#22C55E',       // Success states
      error: '#EF4444',         // Error states
      warning: '#F59E0B',       // Warning states
      info: '#3B82F6',          // Info states
    },
    // Additional color properties for compatibility
    success: '#22C55E',
    error: '#EF4444',
    warning: '#F59E0B',
    primary: '#4A90E2',
    secondary: '#8FAADC',
    tertiary: '#6366F1',
    muted: '#64748B',
    inverse: '#FFFFFF',
    border: '#333333',
    borderHover: '#444444',
    divider: '#2A2A2A',
    shadow: '#000000',
    disabled: '#666666',
    destructive: '#EF4444',
    currentTheme: 'dark',
    interactive: {
      button: {
        primary: '#4A90E2',
        secondary: '#8FAADC',
        outline: '#4A90E2',
        ghost: 'transparent',
        destructive: '#EF4444',
      },
      hover: {
        primary: '#357ABD',
        secondary: '#7A9BC7',
        card: '#2A2A2A',
      },
    },
    userLevel: {
      bronze: '#F59E0B',        // Orange bronze
      silver: '#6B7280',        // Gray silver
      gold: '#FCD34D',          // Yellow gold
      platinum: '#A855F7',      // Pink platinum
    },
  },

  light: {
    background: {
      primary: '#FFFFFF',       // Pure white base
      secondary: '#F8FAFC',     // Very light gray for subtle contrast
      tertiary: '#F1F5F9',      // Light gray for input fields
      card: '#FFFFFF',          // White cards
      input: '#F8FAFC',         // Light input backgrounds
      overlay: '#FFFFFF',       // White overlays
    },
    text: {
      primary: '#0F172A',       // Very dark blue for maximum contrast
      secondary: '#334155',     // Dark gray for secondary text
      tertiary: '#475569',      // Medium gray for tertiary text
      muted: '#64748B',         // Light gray for muted text
      inverse: '#FFFFFF',       // White text on dark backgrounds
    },
    ui: {
      border: '#E2E8F0',        // Light gray borders
      borderHover: '#CBD5E1',   // Slightly darker on hover
      divider: '#F1F5F9',       // Very light dividers
      shadow: 'rgba(0, 0, 0, 0.08)', // Subtle shadows
    },
    brand: {
      primary: '#2563EB',       // Blue brand color
      secondary: '#3B82F6',     // Lighter blue
      accent: '#6366F1',        // Purple accent
    },
    status: {
      success: '#059669',       // Green success
      error: '#DC2626',         // Red error
      warning: '#D97706',       // Orange warning
      info: '#2563EB',          // Blue info
    },
    // Additional color properties for compatibility
    success: '#059669',
    error: '#DC2626',
    warning: '#D97706',
    primary: '#2563EB',
    secondary: '#3B82F6',
    tertiary: '#6366F1',
    muted: '#64748B',
    inverse: '#FFFFFF',
    border: '#E2E8F0',
    borderHover: '#CBD5E1',
    divider: '#F1F5F9',
    shadow: 'rgba(0, 0, 0, 0.08)',
    disabled: '#9CA3AF',
    destructive: '#DC2626',
    currentTheme: 'light',
    interactive: {
      button: {
        primary: '#2563EB',
        secondary: '#3B82F6',
        outline: '#2563EB',
        ghost: 'transparent',
        destructive: '#DC2626',
      },
      hover: {
        primary: '#1D4ED8',
        secondary: '#2563EB',
        card: '#F1F5F9',
      },
    },
    userLevel: {
      bronze: '#F59E0B',        // Orange bronze
      silver: '#6B7280',        // Gray silver
      gold: '#FCD34D',          // Yellow gold
      platinum: '#A855F7',      // Pink platinum
    },
  },

  rainbow: {
    background: {
      primary: '#F3E8FF',       // Light purple base
      secondary: '#EDE9FE',     // Very light purple
      tertiary: '#DDD6FE',      // Light purple for inputs
      card: '#F3E8FF',          // Light purple cards
      input: '#EDE9FE',         // Light purple inputs
      overlay: '#F3E8FF',       // Light purple overlays
    },
    text: {
      primary: '#581C87',       // Dark purple text
      secondary: '#7C3AED',     // Medium purple
      tertiary: '#8B5CF6',      // Light purple
      muted: '#A78BFA',         // Very light purple
      inverse: '#FFFFFF',       // White text
    },
    ui: {
      border: '#C4B5FD',        // Light purple borders
      borderHover: '#A78BFA',   // Medium purple on hover
      divider: '#DDD6FE',       // Very light dividers
      shadow: 'rgba(139, 92, 246, 0.1)', // Purple shadows
    },
    brand: {
      primary: '#8B5CF6',       // Purple primary
      secondary: '#F3E8FF',     // Pink secondary
      accent: '#EC4899',        // Pink accent
    },
    status: {
      success: '#10B981',       // Green success
      error: '#EF4444',         // Red error
      warning: '#F59E0B',       // Orange warning
      info: '#3B82F6',          // Blue info
    },
    // Additional color properties for compatibility
    success: '#10B981',
    error: '#EF4444',
    warning: '#F59E0B',
    primary: '#8B5CF6',
    secondary: '#F3E8FF',
    tertiary: '#EC4899',
    muted: '#A78BFA',
    inverse: '#FFFFFF',
    border: '#C4B5FD',
    borderHover: '#A78BFA',
    divider: '#DDD6FE',
    shadow: 'rgba(139, 92, 246, 0.1)',
    disabled: '#C4B5FD',
    destructive: '#EF4444',
    currentTheme: 'rainbow',
    interactive: {
      button: {
        primary: '#8B5CF6',     // Purple primary buttons
        secondary: '#F3E8FF',   // Light purple secondary
        outline: '#C4B5FD',     // Light purple border
        ghost: 'transparent',   // Transparent ghost
        destructive: '#EF4444', // Red destructive
      },
      hover: {
        primary: '#7C3AED',     // Darker purple on hover
        secondary: '#EDE9FE',   // Slightly darker purple
        card: '#F3E8FF',        // Light purple hover for cards
      },
    },
    userLevel: {
      bronze: '#F59E0B',        // Orange bronze
      silver: '#6B7280',        // Gray silver
      gold: '#FCD34D',          // Yellow gold
      platinum: '#A855F7',      // Pink platinum
    },
  },
};

interface ThemeContextType {
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  colors: ThemeColors;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function MobileThemeProvider({ children }: { children: React.ReactNode }) {
  const { data: session } = useSession();
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('dark');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, [session]);

  const loadTheme = async () => {
    try {
      // Priority 1: User session preference (if logged in)
      if (session?.user?.theme && isValidTheme(session.user.theme)) {
        setCurrentTheme(session.user.theme as ThemeType);
        await AsyncStorage.setItem('theme', session.user.theme);
        setIsLoading(false);
        return;
      }

      // Priority 2: Local storage
      const savedTheme = await AsyncStorage.getItem('theme');
      if (savedTheme && isValidTheme(savedTheme)) {
        setCurrentTheme(savedTheme as ThemeType);
        setIsLoading(false);
        return;
      }

      // Priority 3: Default to dark
      setCurrentTheme('dark');
      await AsyncStorage.setItem('theme', 'dark');
    } catch (error) {
      console.warn('Failed to load theme from storage:', error);
      setCurrentTheme('dark');
    } finally {
      setIsLoading(false);
    }
  };

  const setTheme = async (theme: ThemeType) => {
    try {
      setCurrentTheme(theme);
      await AsyncStorage.setItem('theme', theme);
      
      // If user is logged in, sync with server
      if (session?.user) {
        try {
          await fetch('/api/user/preferences', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              theme: theme,
            }),
          });
        } catch (error) {
          console.warn('Failed to sync theme with server:', error);
        }
      }
    } catch (error) {
      console.warn('Failed to save theme to storage:', error);
    }
  };

  const colors = themes[currentTheme];

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, colors, isLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a MobileThemeProvider');
  }
  return context;
}

function isValidTheme(theme: string): boolean {
  return theme === 'dark' || theme === 'light' || theme === 'rainbow';
}

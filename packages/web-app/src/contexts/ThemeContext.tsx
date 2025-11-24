'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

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
    interactive: {
      button: {
        primary: '#4A90E2',     // Primary button background
        secondary: '#2A2A2A',   // Secondary button background
        outline: '#333333',     // Outline button border
        ghost: 'transparent',   // Ghost button background
        destructive: '#EF4444', // Destructive button background
      },
      hover: {
        primary: '#3A7BC8',     // Primary button hover
        secondary: '#3A3A3A',   // Secondary button hover
        card: '#222222',        // Card hover background
      },
    },
    userLevel: {
      bronze: '#B45309',        // Bronze user level
      silver: '#6B7280',        // Silver user level
      gold: '#F59E0B',          // Gold user level
      platinum: '#8B5CF6',      // Platinum user level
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
    interactive: {
      button: {
        primary: '#2563EB',     // Blue primary buttons
        secondary: '#F1F5F9',   // Light gray secondary
        outline: '#E2E8F0',     // Light border for outline
        ghost: 'transparent',   // Transparent ghost
        destructive: '#DC2626', // Red destructive
      },
      hover: {
        primary: '#1D4ED8',     // Darker blue on hover
        secondary: '#E2E8F0',   // Slightly darker gray
        card: '#F8FAFC',        // Very light hover for cards
      },
    },
    userLevel: {
      bronze: '#B45309',        // Bronze user level
      silver: '#6B7280',        // Silver user level
      gold: '#F59E0B',          // Gold user level
      platinum: '#8B5CF6',      // Platinum user level
    },
  },
  rainbow: {
    background: {
      primary: '#FEF7FF',       // Very light purple tint
      secondary: '#F3E8FF',     // Light purple background
      tertiary: '#EDE9FE',      // Light indigo for inputs
      card: '#FFFFFF',          // White cards
      input: '#F3E8FF',         // Light purple input backgrounds
      overlay: '#FFFFFF',       // White overlays
    },
    text: {
      primary: '#1E1B4B',       // Very dark purple for contrast
      secondary: '#4338CA',     // Purple secondary text
      tertiary: '#6366F1',      // Indigo tertiary text
      muted: '#8B5CF6',         // Purple muted text
      inverse: '#FFFFFF',       // White text on dark backgrounds
    },
    ui: {
      border: '#C4B5FD',        // Light purple borders
      borderHover: '#A78BFA',   // Medium purple on hover
      divider: '#DDD6FE',       // Very light purple dividers
      shadow: 'rgba(139, 92, 246, 0.1)', // Purple tinted shadows
    },
    brand: {
      primary: '#8B5CF6',       // Purple primary
      secondary: '#A855F7',     // Pink secondary
      accent: '#EC4899',        // Pink accent
    },
    status: {
      success: '#10B981',       // Green success
      error: '#EF4444',         // Red error
      warning: '#F59E0B',       // Orange warning
      info: '#3B82F6',          // Blue info
    },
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
  getTransparent: (hex: string, opacity: number) => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps { children: React.ReactNode; initialTheme?: ThemeType }

export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  const getInitialTheme = (): ThemeType => {
    // Use initialTheme from server first to prevent hydration mismatch
    if (initialTheme && (initialTheme === 'dark' || initialTheme === 'light' || initialTheme === 'rainbow')) {
      return initialTheme;
    }
    
    try {
      if (typeof document !== 'undefined') {
        const cls = document.documentElement.className;
        if (cls === 'dark' || cls === 'light' || cls === 'rainbow') {
          return cls as ThemeType;
        }
      }
      if (typeof window !== 'undefined') {
        const ls = window.localStorage?.getItem('theme') as ThemeType | null;
        if (ls && (ls === 'dark' || ls === 'light' || ls === 'rainbow')) {
          return ls;
        }
      }
    } catch {}
    return 'dark';
  };

  const [currentTheme, setCurrentTheme] = useState<ThemeType>(initialTheme || 'dark');
  const [isLoading, setIsLoading] = useState(true); // Start as true to prevent flash

  // Apply theme immediately on mount to prevent flash
  useEffect(() => {
    const initialTheme = getInitialTheme();
    document.documentElement.classList.remove('dark', 'light', 'rainbow');
    document.documentElement.classList.add(initialTheme);
  }, []);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        // If we have an initialTheme from server, use it and set loading to false immediately
        if (initialTheme) {
          setCurrentTheme(initialTheme);
          setIsLoading(false);
          
          // Still try to sync with server in background, but don't block UI
          try {
            const response = await fetch('/api/user/theme', {
              credentials: 'include'
            });
            
            if (response.ok) {
              const data = await response.json();
              const serverTheme = data.theme as ThemeType;
              
              if (serverTheme && Object.keys(themes).includes(serverTheme) && serverTheme !== initialTheme) {
                setCurrentTheme(serverTheme);
                localStorage.setItem('theme', serverTheme);
              }
            }
          } catch (error) {
            // Silently fail server sync
          }
          return;
        }

        // Fallback: check localStorage for immediate response
        const localTheme = localStorage.getItem('theme') as ThemeType;
        if (localTheme && Object.keys(themes).includes(localTheme)) {
          setCurrentTheme(localTheme);
          setIsLoading(false);
        } else {
          setIsLoading(false);
        }

        // Then try to sync with server if user is logged in (async, don't block UI)
        try {
          const response = await fetch('/api/user/theme', {
            credentials: 'include'
          });
          
          if (response.ok) {
            const data = await response.json();
            const serverTheme = data.theme as ThemeType;
            
            if (serverTheme && Object.keys(themes).includes(serverTheme)) {
              setCurrentTheme(serverTheme);
              localStorage.setItem('theme', serverTheme);
            }
          }
        } catch (error) {
          // Silently fail server sync, local theme is already set
        }
      } catch (error) {
        console.error('Error loading theme:', error);
        setCurrentTheme('dark');
        setIsLoading(false);
      }
    };

    loadTheme();
  }, [initialTheme]);

  useEffect(() => {
    // Update document class when theme changes
    document.documentElement.classList.remove('dark', 'light', 'rainbow');
    document.documentElement.classList.add(currentTheme);
    localStorage.setItem('theme', currentTheme);

    // Update CSS custom properties for global theme application
    const root = document.documentElement;
    const themeColors = themes[currentTheme];
    
    // Update background colors
    root.style.setProperty('--bg-primary', themeColors.background.primary);
    root.style.setProperty('--bg-secondary', themeColors.background.secondary);
    root.style.setProperty('--bg-tertiary', themeColors.background.tertiary);
    root.style.setProperty('--bg-card', themeColors.background.card);
    root.style.setProperty('--bg-input', themeColors.background.input);
    root.style.setProperty('--bg-overlay', themeColors.background.overlay);
    
    // Update text colors
    root.style.setProperty('--text-primary', themeColors.text.primary);
    root.style.setProperty('--text-secondary', themeColors.text.secondary);
    root.style.setProperty('--text-tertiary', themeColors.text.tertiary);
    root.style.setProperty('--text-muted', themeColors.text.muted);
    root.style.setProperty('--text-inverse', themeColors.text.inverse);
    
    // Update UI colors
    root.style.setProperty('--ui-border', themeColors.ui.border);
    root.style.setProperty('--ui-border-hover', themeColors.ui.borderHover);
    root.style.setProperty('--ui-divider', themeColors.ui.divider);
    root.style.setProperty('--ui-shadow', themeColors.ui.shadow);
    
    // Update brand colors
    root.style.setProperty('--brand-primary', themeColors.brand.primary);
    root.style.setProperty('--brand-secondary', themeColors.brand.secondary);
    root.style.setProperty('--brand-accent', themeColors.brand.accent);
    
    // Update status colors
    root.style.setProperty('--status-success', themeColors.status.success);
    root.style.setProperty('--status-error', themeColors.status.error);
    root.style.setProperty('--status-warning', themeColors.status.warning);
    root.style.setProperty('--status-info', themeColors.status.info);
    
    // Update interactive colors
    root.style.setProperty('--btn-primary', themeColors.interactive.button.primary);
    root.style.setProperty('--btn-secondary', themeColors.interactive.button.secondary);
    root.style.setProperty('--btn-outline', themeColors.interactive.button.outline);
    root.style.setProperty('--btn-ghost', themeColors.interactive.button.ghost);
    root.style.setProperty('--btn-destructive', themeColors.interactive.button.destructive);
    
    root.style.setProperty('--hover-primary', themeColors.interactive.hover.primary);
    root.style.setProperty('--hover-secondary', themeColors.interactive.hover.secondary);
    root.style.setProperty('--hover-card', themeColors.interactive.hover.card);
    
    // Update user level colors
    root.style.setProperty('--user-bronze', themeColors.userLevel.bronze);
    root.style.setProperty('--user-silver', themeColors.userLevel.silver);
    root.style.setProperty('--user-gold', themeColors.userLevel.gold);
    root.style.setProperty('--user-platinum', themeColors.userLevel.platinum);
  }, [currentTheme]);

  const setTheme = async (theme: ThemeType) => {
    try {
      // Update local state immediately for responsive UI
      setCurrentTheme(theme);
      localStorage.setItem('theme', theme);

      // Sync with server if user is logged in
      try {
        const response = await fetch('/api/user/theme', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({ theme })
        });

        if (!response.ok) {
        }
      } catch (error) {
      }
    } catch (error) {
      console.error('Error setting theme:', error);
    }
  };

  const getTransparent = (hex: string, opacity: number) => {
    // Support hex like #RRGGBB or rgb/rgba strings; fall back to provided value
    try {
      if (hex.startsWith('#')) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, opacity))})`;
      }
      if (hex.startsWith('rgb')) {
        return hex.replace(/rgba?\(([^)]+)\)/, (_m, inner) => {
          const parts = inner.split(',').map((p: string) => p.trim());
          const [r, g, b] = parts;
          return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, opacity))})`;
        });
      }
    } catch {}
    return hex;
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, colors: themes[currentTheme], isLoading, getTransparent }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
} 
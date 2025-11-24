'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type ThemeType = 'dark';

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
};

interface ThemeContextType {
  currentTheme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  colors: ThemeColors;
  isLoading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentTheme, setCurrentTheme] = useState<ThemeType>('dark');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Always use dark theme for admin
    setCurrentTheme('dark');
    localStorage.setItem('theme', 'dark');
  }, []);

  useEffect(() => {
    // Update document class when theme changes
    document.documentElement.classList.remove('light', 'rainbow');
    document.documentElement.classList.add('dark');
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

  const setTheme = (theme: ThemeType) => {
    // Always keep dark theme for admin
    setCurrentTheme('dark');
    localStorage.setItem('theme', 'dark');
  };

  return (
    <ThemeContext.Provider value={{ currentTheme, setTheme, colors: themes[currentTheme], isLoading }}>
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

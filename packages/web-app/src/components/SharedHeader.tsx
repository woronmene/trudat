'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { SearchBar } from '@/components/SearchBar';
import { type Language } from '@/lib/i18n/translations';
import { getEnabledLanguageOptions } from '@/lib/i18n/languageConfig';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { 
  LogIn, 
  Globe, 
  User,
  Menu as MenuIcon,
  X as XIcon,
  LogOut,
  Settings,
  ChevronDown,
  TrendingUp,
  PlusCircle,
  Clock,
  Map,
  Share2,
  Bell,
  MessageSquare,
  LayoutDashboard,
  HelpCircle,
  Megaphone,
  CreditCard,
  Bookmark,
  Plus,
  FileText,
  Info
} from 'lucide-react';
import { signOut } from '@/lib/auth';
import { userLevel } from '@prisma/client';

interface SharedHeaderProps {
  onLanguageChange?: (language: Language) => void;
}

export function SharedHeader({ onLanguageChange }: SharedHeaderProps): JSX.Element {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { language: currentLanguage, setLanguage, t, enabledLanguages } = useTranslation();
  
  // Always use dark theme colors for header
  const darkThemeColors = {
    background: {
      primary: '#1A1A1A',
      secondary: '#2A2A2A',
      tertiary: '#3A3A3A'
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#D1D5DB',
      tertiary: '#9CA3AF'
    },
    ui: {
      border: '#2A2A2A'
    },
    brand: {
      primary: '#3B82F6'
    }
  };
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLanguageMenuOpen, setIsLanguageMenuOpen] = useState(false);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [isUserActive, setIsUserActive] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());
  const menuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const websocketRef = useRef<WebSocket | null>(null);

  // Get userLevel from context
  const { userLevel } = useUserLevel();

  // Fetch unread notification count with retry logic
  const fetchUnreadCount = async (retryCount = 0) => {
    if (status === 'authenticated') {
      try {
        const response = await fetch('/api/notifications/unread-count', {
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        
        const data = await response.json();
        if (data.success) {
          setUnreadNotificationCount(data.count);
        }
      } catch (error) {
        console.error('Failed to fetch unread notification count:', error);
        
        // Exponential backoff for retries (max 3 retries)
        if (retryCount < 3) {
          const delay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s
          setTimeout(() => fetchUnreadCount(retryCount + 1), delay);
        }
      }
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Smart polling based on user activity
  const startSmartPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }

    // Active users: poll every 30 seconds
    // Inactive users: poll every 5 minutes
    const interval = isUserActive ? 30000 : 300000;
    
    pollingIntervalRef.current = setInterval(() => {
      // Only poll if user is still authenticated
      if (status === 'authenticated') {
        fetchUnreadCount();
      }
    }, interval);
  };

  // Track user activity
  useEffect(() => {
    const handleUserActivity = () => {
      const now = Date.now();
      setLastActivity(now);
      
      // User is considered active if they've interacted in the last 2 minutes
      const wasActive = isUserActive;
      const nowActive = (now - lastActivity) < 120000;
      
      if (nowActive !== wasActive) {
        setIsUserActive(nowActive);
      }
    };

    // Listen for user activity
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, handleUserActivity, { passive: true });
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, handleUserActivity);
      });
    };
  }, [isUserActive, lastActivity]);

  // WebSocket connection for real-time updates
  const connectWebSocket = () => {
    if (websocketRef.current?.readyState === WebSocket.OPEN) {
      return; // Already connected
    }

    // Skip WebSocket in development unless explicitly enabled
    if (process.env.NODE_ENV === 'development' && !process.env.NEXT_PUBLIC_WS_URL) {
      return; // Use polling only in development
    }

    try {
      const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEBUG_WS === 'true') {
          console.log('WebSocket connected for notifications');
        }
        // Send authentication if needed
        if (session?.user?.id) {
          ws.send(JSON.stringify({
            type: 'auth',
            userId: session.user.id
          }));
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'notification_update') {
            setUnreadNotificationCount(data.count);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = () => {
        if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEBUG_WS === 'true') {
          console.log('WebSocket disconnected, falling back to polling');
        }
        // Reconnect after 5 seconds
        setTimeout(connectWebSocket, 5000);
      };

      ws.onerror = (error) => {
        // Only log WebSocket errors in development if explicitly enabled
        if (process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_DEBUG_WS === 'true') {
          console.warn('WebSocket connection failed, using polling fallback:', error);
        }
        // Fall back to polling
      };

      websocketRef.current = ws;
    } catch (error) {
      console.error('Failed to connect WebSocket:', error);
      // Fall back to polling
    }
  };

  // Start/restart polling when user activity changes
  useEffect(() => {
    if (status === 'authenticated') {
      fetchUnreadCount(); // Initial fetch
      
      // Try WebSocket first, fall back to polling
      connectWebSocket();
      startSmartPolling();
    }

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
      if (websocketRef.current) {
        websocketRef.current.close();
      }
    };
  }, [status, isUserActive]);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    if (onLanguageChange) {
      onLanguageChange(lang);
    }
  };

  const getUserLevelStyle = (level: userLevel | undefined) => {
    if (!level) return 'bg-gray-200';
    
    switch (level) {
      case 'platinum':
        return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'gold':
        return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
      case 'silver':
        return 'bg-gradient-to-r from-gray-300 to-gray-400';
      case 'bronze':
        return 'bg-gradient-to-r from-yellow-700 to-yellow-900';
      default:
        return 'bg-gray-200';
    }
  };

  const getMenuItemStyle = () => ({
    color: darkThemeColors.text.secondary,
    backgroundColor: 'transparent'
  });

  const getMenuItemHoverStyle = () => ({
    color: darkThemeColors.text.primary,
    backgroundColor: darkThemeColors.background.tertiary
  });

  // All available languages with their native names
  // Get enabled languages from shared config
  const languageOptions = getEnabledLanguageOptions(enabledLanguages);
  const languages = languageOptions.map(lang => ({
    value: lang.code,
    label: lang.nativeName
  }));

  // Stable inline Home icon to avoid hydration mismatches from library updates
  const HomeIcon = ({ className }: { className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ pointerEvents: 'none' }}
    >
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
      <polyline points="9 22 9 12 15 12 15 22"></polyline>
    </svg>
  );

  return (
    <header 
      className="fixed top-0 left-0 right-0 z-[999999999] shadow-md"
      style={{ 
        backgroundColor: darkThemeColors.background.primary, 
        borderBottomColor: darkThemeColors.ui.border,
        borderBottomWidth: '1px'
      }}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0">
              <img
                src="/logo/trudat-logo.png"
                alt="TruDat"
                className="h-10 w-auto"
              />
            </Link>
          </div>

          <div className="hidden sm:flex sm:items-center sm:space-x-4">
            {pathname !== '/' && (
              <a
                href="/"
                className="rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 relative z-[1000000001] cursor-pointer no-underline"
                style={{ 
                  backgroundColor: darkThemeColors.background.secondary,
                  color: darkThemeColors.text.secondary,
                  pointerEvents: 'auto',
                  position: 'relative',
                  zIndex: 1000000001,
                  display: 'inline-block',
                  border: 'none',
                  textDecoration: 'none'
                }}
                onClick={() => {
                  // Close any open menus to avoid overlays intercepting navigation
                  setIsLanguageMenuOpen(false);
                  setIsUserMenuOpen(false);
                  setIsMenuOpen(false);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = darkThemeColors.text.primary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = darkThemeColors.text.secondary;
                }}
                title="Go to Home"
              >
                <span className="sr-only">Home</span>
                <HomeIcon className="h-5 w-5" />
              </a>
            )}

            <div className="flex-shrink-0">
              <SearchBar />
            </div>

            <div className="relative">
              <button
                type="button"
                className="rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                style={{ 
                  backgroundColor: darkThemeColors.background.secondary,
                  color: darkThemeColors.text.secondary
                }}
                onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = darkThemeColors.text.primary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = darkThemeColors.text.secondary;
                }}
              >
                <span className="sr-only">Change language</span>
                <Globe className="h-5 w-5" />
              </button>
              {isLanguageMenuOpen && (
                <div 
                  className="absolute right-0 mt-2 w-48 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-[999999999]" 
                  style={{ 
                    zIndex: 999999999,
                    backgroundColor: darkThemeColors.background.secondary,
                    borderColor: darkThemeColors.ui.border
                  }}
                >
                  <div className="py-1" role="menu" aria-orientation="vertical">
                    {languages.map((lang) => (
                      <button
                        key={lang.value}
                        onClick={() => {
                          handleLanguageChange(lang.value as Language);
                          setIsLanguageMenuOpen(false);
                        }}
                        className="block w-full text-left px-4 py-2 text-sm"
                        style={{
                          color: currentLanguage === lang.value ? darkThemeColors.text.primary : darkThemeColors.text.secondary,
                          backgroundColor: currentLanguage === lang.value ? darkThemeColors.background.tertiary : 'transparent'
                        }}
                        onMouseEnter={(e) => {
                          if (currentLanguage !== lang.value) {
                            e.currentTarget.style.color = darkThemeColors.text.primary;
                            e.currentTarget.style.backgroundColor = darkThemeColors.background.tertiary;
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (currentLanguage !== lang.value) {
                            e.currentTarget.style.color = darkThemeColors.text.secondary;
                            e.currentTarget.style.backgroundColor = 'transparent';
                          }
                        }}
                        role="menuitem"
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                className="rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 relative"
                style={{ 
                  backgroundColor: darkThemeColors.background.secondary,
                  color: darkThemeColors.text.secondary
                }}
                onClick={() => {
                  setIsUserMenuOpen(!isUserMenuOpen);
                  if (!isUserMenuOpen) {
                    fetchUnreadCount(); // Refresh count when opening menu
                  }
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = darkThemeColors.text.primary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = darkThemeColors.text.secondary;
                }}
              >
                <span className="sr-only">Open user menu</span>
                <User className="h-5 w-5" />
                {unreadNotificationCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 h-5 w-5 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ 
                      backgroundColor: '#EF4444',
                      color: '#FFFFFF'
                    }}
                  >
                    {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                  </span>
                )}
              </button>

              {isUserMenuOpen && (
                <div 
                  className="origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 ring-1 ring-black ring-opacity-5 focus:outline-none z-[999999999]" 
                  style={{ 
                    zIndex: 999999999,
                    backgroundColor: darkThemeColors.background.secondary,
                    borderColor: darkThemeColors.ui.border
                  }}
                >
                  {status === 'authenticated' ? (
                    <>
                      <div className="px-4 py-2 text-sm" style={{ color: darkThemeColors.text.secondary }}>
                        <div className="font-medium" style={{ color: darkThemeColors.text.primary }}>{session.user.name}</div>
                        <div style={{ color: darkThemeColors.text.tertiary }}>{session.user.email}</div>
                        {userLevel && (
                          <div className={`mt-1 px-2 py-1 rounded text-xs text-white ${getUserLevelStyle(userLevel)}`}>
                            {userLevel}
                          </div>
                        )}
                      </div>
                      <Link
                        href="/create-poll"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <Plus className="h-4 w-4 mr-2" />
                          {t('navigation.createPoll')}
                        </div>
                      </Link>
                      <Link
                        href="/dashboard"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <LayoutDashboard className="h-4 w-4 mr-2" />
                          {t('navigation.dashboard')}
                        </div>
                      </Link>
                      <Link
                        href="/bookmarks"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <Bookmark className="h-4 w-4 mr-2" />
                          {t('navigation.bookmarks')}
                        </div>
                      </Link>
                      <Link
                        href="/forums"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          {t('navigation.forum')}
                        </div>
                      </Link>
                      <Link
                        href="/about-us"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <Info className="h-4 w-4 mr-2" />
                          {t('navigation.aboutUs')}
                        </div>
                      </Link>
                      <Link
                        href="/testimonials"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <FileText className="h-4 w-4 mr-2" />
                          {t('navigation.testimonials')}
                        </div>
                      </Link>
                      <Link
                        href="/profile"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          {t('navigation.profile')}
                        </div>
                      </Link>
                      <Link
                        href="/settings"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <Settings className="h-4 w-4 mr-2" />
                          {t('navigation.settings')}
                        </div>
                      </Link>
                      <button
                        onClick={() => signOut()}
                        className="block w-full text-left px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <LogOut className="h-4 w-4 mr-2" />
                          {t('navigation.signOut')}
                        </div>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <LogIn className="h-4 w-4 mr-2" />
                          {t('navigation.signIn')}
                        </div>
                      </Link>
                      <Link
                        href="/register"
                        className="block px-4 py-2 text-sm"
                        style={getMenuItemStyle()}
                        onMouseEnter={(e) => Object.assign(e.currentTarget.style, getMenuItemHoverStyle())}
                        onMouseLeave={(e) => Object.assign(e.currentTarget.style, getMenuItemStyle())}
                      >
                        <div className="flex items-center">
                          <User className="h-4 w-4 mr-2" />
                          {t('navigation.register')}
                        </div>
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center sm:hidden">
            <button
              type="button"
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-[#2A2A2A] focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <XIcon className="block h-6 w-6" aria-hidden="true" />
              ) : (
                <MenuIcon className="block h-6 w-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="sm:hidden z-[999999] relative" id="mobile-menu" style={{ zIndex: 999999 }}>
          <div className="px-2 pt-2 pb-3 space-y-1">
            <SearchBar />
            <div className="flex justify-center space-x-4 py-4">
              <button
                type="button"
                className="bg-[#2A2A2A] rounded-full p-2 text-gray-300 hover:text-white"
                onClick={() => setIsLanguageMenuOpen(!isLanguageMenuOpen)}
              >
                <Globe className="h-5 w-5" />
              </button>
              {status === 'authenticated' ? (
                <Link
                  href="/profile"
                  className="bg-[#2A2A2A] rounded-full p-2 text-gray-300 hover:text-white"
                >
                  <User className="h-5 w-5" />
                </Link>
              ) : (
                <Link
                  href="/login"
                  className="bg-[#2A2A2A] rounded-full p-2 text-gray-300 hover:text-white"
                >
                  <LogIn className="h-5 w-5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
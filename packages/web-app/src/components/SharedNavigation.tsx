'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { 
  Home, 
  TrendingUp, 
  Settings, 
  User, 
  HelpCircle, 
  Search, 
  MessageSquare, 
  Plus,
  LogOut,
  Menu as MenuIcon,
  X as XIcon,
  Bookmark,
  Clock,
  Map,
  Share2,
  Bell,
  FileText,
  Crown,
  Star,
  Shield,
  Award,
  Store
} from 'lucide-react';
import { signOut } from '@/lib/auth';
import Image from 'next/image';
import { useSentinelFeatures, isFeatureDisabled } from '@/hooks/useSentinelFeatures';

export function SharedNavigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();
  const { t } = useTranslation();
  const pathname = usePathname();
  const { disabledFeatures } = useSentinelFeatures();

  // Check if poll creation is disabled via sentinel
  const isPollCreationDisabled = isFeatureDisabled('poll_creation', disabledFeatures);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const userLevel = session?.user?.userLevel || 'BRONZE';

  const navItems = [
    {
      title: t('header.home'),
      href: '/',
      icon: <Home className="w-5 h-5" />,
      showAlways: true
    },
    {
      title: t('navigation.dashboard'),
      href: '/dashboard',
      icon: <TrendingUp className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Create Poll',
      href: '/create-poll',
      icon: <Plus className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true,
      hidden: isPollCreationDisabled
    },
    {
      title: 'Manage Polls',
      href: '/manage-polls',
      icon: <Settings className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Vote History',
      href: '/vote-history',
      icon: <Clock className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Bookmarks',
      href: '/bookmarks',
      icon: <Bookmark className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Analytics',
      href: '/analytics',
      icon: <TrendingUp className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true,
      userLevelRequired: ['SILVER', 'GOLD', 'PLATINUM']
    },
    {
              title: 'HeatMap',
        href: '/heat-map',
      icon: <Map className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true,
      userLevelRequired: ['GOLD', 'PLATINUM']
    },
    {
      title: 'Shared Analytics',
      href: '/shared-analytics',
      icon: <Share2 className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Discussion',
      href: '/forums',
      icon: <MessageSquare className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Notifications',
      href: '/notifications',
      icon: <Bell className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'MarketPlace',
      href: '/marketplace',
      icon: <Store className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: 'Testimonials',
      href: '/testimonials',
      icon: <FileText className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: t('header.profile'),
      href: '/profile',
      icon: <User className="w-5 h-5" />,
      showAlways: false,
      requiresAuth: true
    },
    {
      title: t('nav.settings'),
      href: '/settings',
      icon: <Settings className="w-5 h-5" />,
      showAlways: true
    },
    {
      title: 'Help',
      href: '/help',
      icon: <HelpCircle className="w-5 h-5" />,
      showAlways: true
    }
  ];

  const getUserLevelIcon = (level: string) => {
    const upperLevel = level.toUpperCase();
    switch (upperLevel) {
      case 'PLATINUM':
        return <Crown className="w-4 h-4" />;
      case 'GOLD':
        return <Award className="w-4 h-4" />;
      case 'SILVER':
        return <Star className="w-4 h-4" />;
      case 'BRONZE':
        return <Shield className="w-4 h-4" />;
      default:
        return <Shield className="w-4 h-4" />;
    }
  };

  const renderNavItem = (item: typeof navItems[0]) => {
    if (!item.showAlways && !session && item.requiresAuth) return null;
    
    // Skip rendering if item is hidden
    if (item.hidden) return null;
    
    // Check user level requirements
    if (item.userLevelRequired && !item.userLevelRequired.includes(userLevel.toUpperCase())) return null;

    const isActive = pathname === item.href;
    const baseClasses = "flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors";
    const activeClasses = isActive 
      ? "bg-[#272727] text-white" 
      : "text-gray-300 hover:bg-[#272727] hover:text-white";

    return (
      <Link
        key={item.href}
        href={item.href}
        className={`${baseClasses} ${activeClasses}`}
      >
        <span className="mr-3">{item.icon}</span>
        {item.title}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleMenu}
        className="md:hidden p-2 hover:bg-[#272727] rounded-lg"
      >
        {isMenuOpen ? <XIcon className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
      </button>

      {/* Mobile Menu */}
      <div className={`fixed inset-0 z-50 md:hidden ${isMenuOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black bg-opacity-50" onClick={toggleMenu}></div>
        <div className="fixed left-0 top-0 h-full w-64 shadow-xl" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          <div className="flex items-center justify-between p-4 border-b border-[#333333]">
            <div className="flex items-center space-x-3">
              {session?.user?.image ? (
                <Image
                  src={session.user.image}
                  alt="Profile"
                  width={32}
                  height={32}
                  className="rounded-full"
                />
              ) : (
                <div className="w-8 h-8 bg-[#4A90E2] rounded-full flex items-center justify-center">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
              <div>
                <p className="text-white font-medium text-sm">
                  {session?.user?.name || session?.user?.username || 'Guest'}
                </p>
                {session?.user?.userLevel && (
                  <div className="flex items-center space-x-1">
                    {getUserLevelIcon(session.user.userLevel)}
                    <span className="text-xs text-gray-400">{session.user.userLevel}</span>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={toggleMenu}
              className="text-gray-400 hover:text-white"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto p-4 space-y-1">
            {navItems.map(renderNavItem)}
            {/* User Level Badge (Mobile) */}
            {session?.user?.userLevel && (
              <div className="flex justify-center my-4">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-md border 
                    ${session.user.userLevel.toUpperCase() === 'PLATINUM' ? 'bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-500 text-white border-transparent' : ''}
                    ${session.user.userLevel.toUpperCase() === 'GOLD' ? 'bg-gradient-to-r from-yellow-300 to-yellow-500 text-yellow-900 border-yellow-400' : ''}
                    ${session.user.userLevel.toUpperCase() === 'SILVER' ? 'bg-gradient-to-r from-gray-200 to-gray-400 text-gray-800 border-gray-300' : ''}
                    ${session.user.userLevel.toUpperCase() === 'BRONZE' ? 'bg-gradient-to-r from-yellow-800 to-yellow-600 text-white border-yellow-900' : ''}
                  `}
                  title={`Your subscription level: ${session.user.userLevel}`}
                >
                  {session.user.userLevel.toUpperCase()} USER
                </span>
              </div>
            )}
            {session && (
              <button
                onClick={async () => {
                  await signOut();
                }}
                className="w-full flex items-center px-4 py-2 text-sm font-medium text-gray-300 hover:bg-[#272727] hover:text-white rounded-md transition-colors"
              >
                <LogOut className="w-5 h-5 mr-3" />
                {t('header.logout')}
              </button>
            )}
          </nav>
        </div>
      </div>

      {/* Desktop Menu */}
      <nav className="hidden md:flex flex-col space-y-1">
        {navItems.map(renderNavItem)}
        {/* User Level Badge (Desktop) */}
        {session?.user?.userLevel && (
          <div className="flex justify-center my-4">
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-md border 
                ${session.user.userLevel.toUpperCase() === 'PLATINUM' ? 'bg-gradient-to-r from-yellow-400 via-pink-400 to-purple-500 text-white border-transparent' : ''}
                ${session.user.userLevel.toUpperCase() === 'GOLD' ? 'bg-gradient-to-r from-yellow-300 to-yellow-500 text-yellow-900 border-yellow-400' : ''}
                ${session.user.userLevel.toUpperCase() === 'SILVER' ? 'bg-gradient-to-r from-gray-200 to-gray-400 text-gray-800 border-gray-300' : ''}
                ${session.user.userLevel.toUpperCase() === 'BRONZE' ? 'bg-gradient-to-r from-yellow-800 to-yellow-600 text-white border-yellow-900' : ''}
              `}
              title={`Your subscription level: ${session.user.userLevel}`}
            >
              {session.user.userLevel.toUpperCase()} USER
            </span>
          </div>
        )}
        {session && (
          <button
            onClick={async () => {
              await signOut();
            }}
            className="flex items-center px-4 py-2 text-sm font-medium text-gray-300 hover:bg-[#272727] hover:text-white rounded-md transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            {t('header.logout')}
          </button>
        )}
      </nav>
    </>
  );
} 
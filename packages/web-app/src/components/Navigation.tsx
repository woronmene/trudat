'use client';

import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { 
  FiMenu, 
  FiX, 
  FiHome, 
  FiTrendingUp, 
  FiSettings, 
  FiGlobe, 
  FiUser, 
  FiSearch, 
  FiPlusCircle, 
  FiMap, 
  FiClock, 
  FiShare2, 
  FiLogOut,
  FiMessageSquare,
  FiShoppingBag
} from 'react-icons/fi';
import type { IconType } from 'react-icons';
import { signOut } from '@/lib/auth';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { Bell } from 'lucide-react';

interface NavigationItem {
  name: string;
  href: string;
  icon: IconType;
  show: boolean;
}

const Navigation = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { language, setLanguage } = useLanguage();
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { userLevel } = useUserLevel();
  const [unreadCount, setUnreadCount] = useState(0);

  const languages = [
    { value: 'en', label: 'English' },
    { value: 'zh', label: '中文' },
    { value: 'fr', label: 'Français' },
    { value: 'de', label: 'Deutsch' },
    { value: 'it', label: 'Italiano' },
    { value: 'ja', label: '日本語' },
    { value: 'ko', label: '한국어' },
    { value: 'pid', label: 'Pidgin' },
    { value: 'pt', label: 'Português' },
    { value: 'ru', label: 'Русский' },
    { value: 'es', label: 'Español' },
    { value: 'sw', label: 'Kiswahili' },
    { value: 'ar', label: 'العربية' },
    { value: 'hi', label: 'हिन्दी' }
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const isActive = (path: string) => pathname === path;

  const navigationItems: NavigationItem[] = [
    {
      name: 'Home',
      href: '/',
      icon: FiHome,
      show: true
    },
    {
      name: 'Create Poll',
      href: '/create-poll',
      icon: FiPlusCircle,
      show: true
    },
    {
      name: 'Analytics',
      href: '/analytics',
      icon: FiTrendingUp,
      show: session?.user && ['SILVER', 'GOLD', 'PLATINUM'].includes(userLevel)
    },
    {
      name: 'Vote History',
      href: '/vote-history',
      icon: FiClock,
      show: session?.user
    },
    {
      name: 'HeatMap',
      href: '/heat-map',
      icon: FiMap,
      show: session?.user && ['GOLD', 'PLATINUM'].includes(userLevel)
    },
    {
      name: 'Notifications',
      href: '/notifications',
      icon: Bell,
      show: session?.user
    },
    {
      name: 'MarketPlace',
      href: '/marketplace',
      icon: FiShoppingBag,
      show: session?.user
    },
    {
      name: 'Leave a Testimonial',
      href: '/testimonials',
      icon: FiMessageSquare,
      show: session?.user
    },
    {
      name: 'Manage Polls',
      href: '/manage-polls',
      icon: FiSettings,
      show: true,
    },
  ];

  const userItems: NavigationItem[] = [
    {
      name: 'Profile',
      href: '/profile',
      icon: FiUser,
      show: session?.user
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: FiSettings,
      show: session?.user
    }
  ];

  useEffect(() => {
    fetchUnreadCount();
    // Set up polling for unread notifications
    const interval = setInterval(fetchUnreadCount, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch('/api/notifications/unread-count');
      if (!response.ok) throw new Error('Failed to fetch unread count');
      const data = await response.json();
      setUnreadCount(data.count);
    } catch (error) {
      console.error('Failed to fetch unread notifications count:', error);
    }
  };

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-10 w-64 bg-gray-900 text-white transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <h1 className="text-xl font-bold">trudat</h1>
          <button
            onClick={toggleSidebar}
            className="lg:hidden text-white focus:outline-none"
          >
            <FiX className="h-6 w-6" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-gray-800">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Search polls..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <FiSearch className="h-5 w-5" />
            </button>
          </form>
        </div>

        <nav className="mt-8">
          {/* Main Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">
              Navigation
            </h3>
            <div className="space-y-1">
              {navigationItems.map((item) => {
                if (!item.show) return null;
                const Icon = item.icon;
                const isNotificationItem = item.name === 'Notifications';
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.href)
                        ? 'bg-white/20 text-white'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <div className="relative">
                      <Icon className="w-5 h-5" />
                      {isNotificationItem && unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-bold">
                          {unreadCount > 99 ? '99+' : unreadCount}
                        </span>
                      )}
                    </div>
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* User Section */}
          {session?.user && (
            <div>
              <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider mb-3">
                Account
              </h3>
              <div className="space-y-1">
                {userItems.map((item) => {
                  if (!item.show) return null;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive(item.href)
                          ? 'bg-white/20 text-white'
                          : 'text-white/70 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      <span>{item.name}</span>
                    </Link>
                  );
                })}
                <button
                  onClick={() => signOut()}
                  className="flex items-center space-x-3 px-3 py-3 rounded-lg text-sm font-medium text-white/70 hover:bg-white/10 hover:text-white w-full"
                >
                  <FiLogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Top Navigation */}
        <div className="bg-white shadow-md">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between h-16">
              <button
                onClick={toggleSidebar}
                className="lg:hidden text-gray-600 focus:outline-none"
              >
                <FiMenu className="h-6 w-6" />
              </button>

              <div className="flex items-center space-x-4">
                {/* Language Selector */}
                <div className="relative">
                  <div className="flex items-center space-x-2">
                    <FiGlobe className="h-5 w-5 text-gray-600" />
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="appearance-none bg-transparent border-none text-gray-700 py-1 pl-2 pr-8 rounded leading-tight focus:outline-none"
                    >
                      {languages.map((lang) => (
                        <option key={lang.value} value={lang.value}>
                          {lang.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <main className="container mx-auto px-4 py-8">
          {/* Your page content goes here */}
        </main>
      </div>
    </div>
  );
};

export default Navigation; 
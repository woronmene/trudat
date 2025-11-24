import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, usePathname } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { 
  FiHome, 
  FiTrendingUp, 
  FiSettings, 
  FiUser, 
  FiPlusCircle, 
  FiMap, 
  FiClock, 
  FiShare2, 
  FiLogOut,
  FiMessageSquare,
  FiShoppingBag
} from 'react-icons/fi';
import { Bell } from 'lucide-react';
import type { IconType } from 'react-icons';
import { signOut } from 'next-auth/react';

interface NavigationItem {
  name: string;
  href: string;
  icon: IconType;
  show: boolean;
}

const MobileNavigation = () => {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const { language } = useLanguage();
  const { userLevel } = useUserLevel();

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
      name: 'Heat Map',
      href: '/heat-map',
      icon: FiMap,
      show: session?.user && ['GOLD', 'PLATINUM'].includes(userLevel)
    },
    {
      name: 'Shared Analytics',
      href: '/shared-analytics',
      icon: FiShare2,
      show: session?.user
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
    }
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

  const isActive = (path: string) => pathname === path;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 lg:hidden">
      <div className="flex justify-around items-center h-16">
        {navigationItems.map((item) => {
          if (!item.show) return null;
          const Icon = item.icon;
          return (
            <button
              key={item.name}
              onClick={() => router.push(item.href)}
              className={`flex flex-col items-center justify-center w-full h-full ${
                isActive(item.href)
                  ? 'text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs mt-1">{item.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default MobileNavigation; 
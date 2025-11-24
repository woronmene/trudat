'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslation } from '@/contexts/TranslationContext';
import { 
  LayoutDashboard, 
  PlusCircle, 
  ListChecks, 
  Settings,
  BarChart,
  Home,
  Store
} from 'lucide-react';
import { useSentinelFeatures, isFeatureDisabled } from '@/hooks/useSentinelFeatures';

export function WebNavigation() {
  const pathname = usePathname();
  const { t } = useTranslation();
  const { disabledFeatures } = useSentinelFeatures();

  // Check if poll creation is disabled via sentinel
  const isPollCreationDisabled = isFeatureDisabled('poll_creation', disabledFeatures);

  const navigation = [
    {
      name: t('header.home'),
      href: '/',
      icon: Home,
      current: pathname === '/'
    },
    {
      name: t('navigation.dashboard'),
      href: '/dashboard',
      icon: LayoutDashboard,
      current: pathname === '/dashboard'
    },
    {
      name: t('navigation.createPoll'),
      href: '/create-poll',
      icon: PlusCircle,
      current: pathname === '/create-poll',
      hidden: isPollCreationDisabled
    },
    {
      name: t('navigation.myPolls'),
      href: '/my-polls',
      icon: ListChecks,
      current: pathname === '/my-polls'
    },
    {
      name: t('navigation.analytics'),
      href: '/analytics',
      icon: BarChart,
      current: pathname === '/analytics'
    },
    {
      name: 'MarketPlace',
      href: '/marketplace',
      icon: Store,
      current: pathname === '/marketplace'
    },
    {
      name: t('navigation.settings'),
      href: '/settings',
      icon: Settings,
      current: pathname === '/settings'
    }
  ];

  return (
    <nav className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-[#2A2A2A] border-r border-[#3A3A3A]">
      <div className="flex flex-col h-full">
        <div className="flex-1 px-3 py-4 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            
            // Skip rendering if item is hidden
            if (item.hidden) {
              return null;
            }
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                  item.current
                    ? 'bg-[#3A3A3A] text-white'
                    : 'text-gray-300 hover:bg-[#3A3A3A] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
} 
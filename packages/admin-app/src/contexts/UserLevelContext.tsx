'use client';

import React, { createContext, useContext } from 'react';
import { useSession } from 'next-auth/react';
import { UserLevel } from '@prisma/client';

interface UserLevelContextType {
  userLevel: UserLevel;
  isLoading: boolean;
  error: string | null;
  upgradeUserLevel: (newLevel: UserLevel) => Promise<void>;
  canCreatePoll: () => boolean;
  canActivatePoll: () => boolean;
  getMaxDraftPolls: () => number;
  getMaxActivePolls: () => number;
}

interface UserLevelProviderProps {
  children: React.ReactNode;
}

const UserLevelContext = createContext<UserLevelContextType | undefined>(undefined);

export function UserLevelProvider({ children }: UserLevelProviderProps) {
  const { data: session, status } = useSession();
  const isLoading = status === 'loading';
  const error = null;

  const userLevel = session?.user?.userLevel || 'bronze';

  const upgradeUserLevel = async (newLevel: UserLevel) => {
    try {
      const response = await fetch('/api/user/upgrade-level', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newLevel }),
      });

      if (!response.ok) {
        throw new Error('Failed to upgrade user level');
      }

      // Session will be updated on next page refresh
    } catch (err) {
      console.error('Failed to upgrade user level:', err);
    }
  };

  const getMaxDraftPolls = () => {
    switch (userLevel) {
      case 'bronze':
        return 1;
      case 'silver':
        return 3;
      case 'gold':
        return 5;
      case 'platinum':
        return 10;
      default:
        return 1;
    }
  };

  const getMaxActivePolls = () => {
    switch (userLevel) {
      case 'bronze':
        return 1;
      case 'silver':
        return 3;
      case 'gold':
        return 10;
      case 'platinum':
        return 30;
      default:
        return 1;
    }
  };

  const value = {
    userLevel,
    isLoading,
    error,
    upgradeUserLevel,
    canCreatePoll: () => true,
    canActivatePoll: () => true,
    getMaxDraftPolls,
    getMaxActivePolls,
  };

  return (
    <UserLevelContext.Provider value={value}>
      {children}
    </UserLevelContext.Provider>
  );
}

export function useUserLevel() {
  const context = useContext(UserLevelContext);
  if (context === undefined) {
    throw new Error('useUserLevel must be used within a UserLevelProvider');
  }
  return context;
} 

'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FINANCIAL_ADMIN_ROLES, AdminRole } from '@/lib/auth';

export const useAuth = () => {
  const { data: session, status } = useSession();
  const router = useRouter();

  const isAuthenticated = status === 'authenticated';
  const isLoading = status === 'loading';

  const isFinancialAdmin = () => {
    return session?.user?.role?.name && FINANCIAL_ADMIN_ROLES.includes(session.user.role.name as AdminRole);
  };

  const requireAuth = () => {
    if (!isAuthenticated && !isLoading) {
      router.push('/login');
      return false;
    }
    return true;
  };

  const requireFinancialAdmin = () => {
    if (!isAuthenticated && !isLoading) {
      router.push('/login');
      return false;
    }
    if (!isFinancialAdmin()) {
      router.push('/unauthorized');
      return false;
    }
    return true;
  };

  return {
    session,
    status,
    isAuthenticated,
    isLoading,
    isFinancialAdmin,
    requireAuth,
    requireFinancialAdmin,
  };
}; 
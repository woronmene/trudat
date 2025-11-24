import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { API_BASE_URL } from '@/config';

export function usePhoneVerification() {
  const { user } = useAuth();
  const [isPhoneVerified, setIsPhoneVerified] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkPhoneVerification = async () => {
      if (!user) {
        setIsPhoneVerified(false);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/api/auth/check-phone-verification`, {
          headers: {
            'Authorization': `Bearer ${user.token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to check phone verification');
        }

        const data = await response.json();
        setIsPhoneVerified(data.isVerified);
      } catch (error) {
        console.error('Error checking phone verification:', error);
        setIsPhoneVerified(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkPhoneVerification();
  }, [user]);

  return { isPhoneVerified, isLoading };
} 
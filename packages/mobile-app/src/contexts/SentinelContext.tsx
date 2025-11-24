import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// SENTINEL MODE: Set to false to disable sentinel functionality during development
const SENTINEL_ENABLED = true;

interface SentinelFeatures {
  disabledFeatures: string[];
  isLoading: boolean;
  error: string | null;
}

interface SentinelContextType extends SentinelFeatures {
  refetch: () => Promise<void>;
}

const SentinelContext = createContext<SentinelContextType | undefined>(undefined);

interface SentinelProviderProps {
  children: ReactNode;
}

export const SentinelProvider: React.FC<SentinelProviderProps> = ({ children }) => {
  const [disabledFeatures, setDisabledFeatures] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasInitialized, setHasInitialized] = useState(false);

  const checkDisabledFeatures = async () => {
    if (!SENTINEL_ENABLED) {
      setDisabledFeatures([]);
      setIsLoading(false);
      setHasInitialized(true);
      return;
    }

    try {
      console.log('🛡️ Sentinel: Checking disabled features...');
      
      // First, check localStorage for immediate response
      let localDisabledFeatures: string[] = [];
      if (typeof window !== 'undefined') {
        try {
          const stored = localStorage.getItem('trudat_disabled_features');
          if (stored) {
            localDisabledFeatures = JSON.parse(stored);
            setDisabledFeatures(localDisabledFeatures);
            console.log('🛡️ Sentinel: Loaded from localStorage:', localDisabledFeatures);
          }
        } catch (error) {
          console.error('Error loading from localStorage:', error);
        }
      }

      // Then sync with server state
      const expectedToken = 'trudat_sentinel_2025_' + new Date().getFullYear();
      const urlParams = new URLSearchParams(window.location.search);
      const authToken = urlParams.get('auth') || localStorage.getItem('sentinel_auth') || expectedToken;
      
      console.log('🛡️ Sentinel: Making API call to sync with server...');
      const response = await fetch(`/api/sentinel/disable-feature?auth=${authToken}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        const serverDisabledFeatures = data.disabledFeatures || [];
        
        console.log('🛡️ Sentinel: Server response:', serverDisabledFeatures);
        
        // Use server state as source of truth, but keep localStorage in sync
        setDisabledFeatures(serverDisabledFeatures);
        
        // Update localStorage if it differs from server state
        if (typeof window !== 'undefined' && JSON.stringify(serverDisabledFeatures) !== JSON.stringify(localDisabledFeatures)) {
          try {
            localStorage.setItem('trudat_disabled_features', JSON.stringify(serverDisabledFeatures));
            console.log('🛡️ Sentinel: Updated localStorage with server state');
          } catch (error) {
            console.error('Error updating localStorage:', error);
          }
        }
      } else {
        // If server fails, keep using localStorage state
        console.warn('🛡️ Sentinel: Failed to sync with server, using localStorage state');
      }
    } catch (err) {
      setError('Error checking disabled features');
      console.error('Sentinel feature check error:', err);
      // Keep using localStorage state even if server fails
    } finally {
      setIsLoading(false);
      setHasInitialized(true);
      console.log('🛡️ Sentinel: Feature check completed');
    }
  };

  const refetch = async () => {
    setIsLoading(true);
    setError(null);
    await checkDisabledFeatures();
  };

  useEffect(() => {
    if (!hasInitialized) {
      checkDisabledFeatures();
    }
  }, [hasInitialized]);

  const value: SentinelContextType = {
    disabledFeatures,
    isLoading,
    error,
    refetch
  };

  return (
    <SentinelContext.Provider value={value}>
      {children}
    </SentinelContext.Provider>
  );
};

export const useSentinelFeatures = (): SentinelContextType => {
  const context = useContext(SentinelContext);
  if (context === undefined) {
    throw new Error('useSentinelFeatures must be used within a SentinelProvider');
  }
  return context;
};

// Utility function to check if a specific feature is disabled
export const isFeatureDisabled = (feature: string, disabledFeatures: string[]): boolean => {
  if (!SENTINEL_ENABLED) return false;
  return disabledFeatures.includes(feature);
};

// Higher-order component for conditional rendering based on sentinel features
export const withSentinelCheck = <P extends object>(
  Component: React.ComponentType<P>,
  featureName: string,
  fallbackComponent?: React.ComponentType
) => {
  const WrappedComponent: React.FC<P> = (props) => {
    const { disabledFeatures, isLoading } = useSentinelFeatures();
    
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
        </div>
      );
    }
    
    if (isFeatureDisabled(featureName, disabledFeatures)) {
      if (fallbackComponent) {
        return <fallbackComponent {...props} />;
      }
      return (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                This feature is temporarily disabled.
              </p>
            </div>
          </div>
        </div>
      );
    }
    
    return <Component {...props} />;
  };
  
  WrappedComponent.displayName = `withSentinelCheck(${Component.displayName || Component.name})`;
  return WrappedComponent;
}; 
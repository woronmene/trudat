import { useState, useEffect, useCallback, useRef } from 'react';
import { api, withRetry, ApiError } from '@/lib/api-client';

// Standard data fetching states
export interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

// Configuration for data fetching
export interface UseApiDataOptions {
  enabled?: boolean;
  retryCount?: number;
  retryDelay?: number;
  onSuccess?: (data: any) => void;
  onError?: (error: string) => void;
  refetchOnMount?: boolean;
  refetchOnWindowFocus?: boolean;
}

// Professional data fetching hook with proper error handling
export function useApiData<T>(
  endpoint: string,
  options: UseApiDataOptions = {}
): ApiState<T> {
  const {
    enabled = true,
    retryCount = 3,
    retryDelay = 1000,
    onSuccess,
    onError,
    refetchOnMount = true,
    refetchOnWindowFocus = false
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetchData = useCallback(async () => {
    if (!enabled || !mountedRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const result = await withRetry(
        () => api.get<T>(endpoint),
        retryCount,
        retryDelay
      );

      if (mountedRef.current) {
        setData(result.data || null);
        onSuccess?.(result.data);
      }
    } catch (err) {
      if (mountedRef.current) {
        const errorMessage = err instanceof ApiError 
          ? err.message 
          : 'An unexpected error occurred';
        
        setError(errorMessage);
        onError?.(errorMessage);
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [endpoint, enabled, retryCount, retryDelay, onSuccess, onError]);

  // Initial fetch
  useEffect(() => {
    if (refetchOnMount) {
      fetchData();
    }
  }, [fetchData, refetchOnMount]);

  // Window focus refetch
  useEffect(() => {
    if (!refetchOnWindowFocus) return;

    const handleFocus = () => {
      fetchData();
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [fetchData, refetchOnWindowFocus]);

  // Cleanup
  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData
  };
}

// Specialized hook for paginated data
export function usePaginatedData<T>(
  endpoint: string,
  page: number = 1,
  limit: number = 12,
  options: Omit<UseApiDataOptions, 'enabled'> = {}
): ApiState<T[]> & { 
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore: boolean;
  } | null;
} {
  const [pagination, setPagination] = useState<{
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore: boolean;
  } | null>(null);

  const apiState = useApiData<T[]>(endpoint, {
    ...options,
    onSuccess: (data) => {
      // Extract pagination from response if available
      if (data && typeof data === 'object' && 'pagination' in data) {
        setPagination((data as any).pagination);
      }
      options.onSuccess?.(data);
    }
  });

  return {
    ...apiState,
    pagination
  };
}

// Hook for mutations (POST, PUT, DELETE)
export function useApiMutation<TData = any, TVariables = any>(
  endpoint: string,
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE' = 'POST'
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TData | null>(null);

  const mutate = useCallback(async (variables?: TVariables) => {
    setLoading(true);
    setError(null);

    try {
      let result;
      switch (method) {
        case 'POST':
          result = await api.post<TData>(endpoint, variables);
          break;
        case 'PUT':
          result = await api.put<TData>(endpoint, variables);
          break;
        case 'PATCH':
          result = await api.patch<TData>(endpoint, variables);
          break;
        case 'DELETE':
          result = await api.delete<TData>(endpoint);
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }

      setData(result.data || null);
      return result.data;
    } catch (err) {
      const errorMessage = err instanceof ApiError 
        ? err.message 
        : 'An unexpected error occurred';
      
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [endpoint, method]);

  return {
    mutate,
    loading,
    error,
    data
  };
}

// Hook for optimistic updates
export function useOptimisticUpdate<T>(
  initialData: T,
  updateFn: (data: T, variables: any) => T
) {
  const [data, setData] = useState<T>(initialData);
  const [isOptimistic, setIsOptimistic] = useState(false);

  const update = useCallback((variables: any) => {
    setData(prev => updateFn(prev, variables));
    setIsOptimistic(true);
  }, [updateFn]);

  const confirm = useCallback((confirmedData: T) => {
    setData(confirmedData);
    setIsOptimistic(false);
  }, []);

  const revert = useCallback(() => {
    setIsOptimistic(false);
    // Data will be reverted by refetch
  }, []);

  return {
    data,
    isOptimistic,
    update,
    confirm,
    revert
  };
}

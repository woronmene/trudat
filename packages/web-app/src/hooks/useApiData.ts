import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/lib/api-client';
import { ApiError } from '@/lib/api-utils';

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
  refetch: () => Promise<void>;
} {
  const [pagination, setPagination] = useState<{
    total: number;
    page: number;
    limit: number;
    pages: number;
    hasMore: boolean;
  } | null>(null);

  // Use a custom hook that handles the full API response
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);
  const optionsRef = useRef(options);

  // Update options ref when options change
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const fetchData = useCallback(async () => {
    if (!mountedRef.current) return;

    setLoading(true);
    setError(null);

    try {
      const fullEndpoint = `${endpoint}?page=${page}&limit=${limit}`;
      
      const result = await api.get<{ success: boolean, data: T[], pagination: any }>(fullEndpoint);
      
      if (mountedRef.current) {
        if (result.success && result.data) {
          setData(result.data);
          setPagination(result.pagination);
          // Call onSuccess if provided
          if (optionsRef.current.onSuccess) {
            optionsRef.current.onSuccess(result.data);
          }
        } else {
          setError('Failed to load data');
          // Call onError if provided
          if (optionsRef.current.onError) {
            optionsRef.current.onError('Failed to load data');
          }
        }
      }
    } catch (err) {
      if (mountedRef.current) {
        const errorMessage = err instanceof ApiError 
          ? err.message 
          : 'An unexpected error occurred';
        
        setError(errorMessage);
        // Call onError if provided
        if (optionsRef.current.onError) {
          optionsRef.current.onError(errorMessage);
        }
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, [endpoint, page, limit]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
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

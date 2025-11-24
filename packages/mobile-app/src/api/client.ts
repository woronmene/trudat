import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiBaseUrl } from '@/utils/api-config';

// Use the correct API URL based on platform and configuration
const getApiUrl = () => {
  return getApiBaseUrl();
};

export const apiClient = axios.create({
  baseURL: getApiUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout
});

// Add authentication interceptor
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add user agent for mobile app identification
    config.headers['User-Agent'] = 'TruDat-Mobile-App/1.0.0';
    
    return config;
  } catch (error) {
    console.error('Error getting auth token:', error);
    return config;
  }
});

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      switch (error.response.status) {
        case 401:
          // Handle unauthorized (token expired)
          await AsyncStorage.removeItem('auth_token');
          console.warn('Authentication token expired');
          break;
        case 403:
          // Handle forbidden (insufficient permissions)
          console.warn('Insufficient permissions for this action');
          break;
        case 400:
          // Handle bad request
          console.error('Bad request:', error.response.data);
          break;
        case 404:
          // Handle not found
          console.error('Resource not found:', error.response.data);
          break;
        case 429:
          // Handle rate limiting
          console.warn('Rate limit exceeded, please try again later');
          break;
        case 500:
          // Handle server error
          console.error('Server error:', error.response.data);
          break;
        default:
          console.error('API error:', error.response.data);
      }
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received:', error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Request setup error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Export a function to update the base URL (useful for testing)
export const updateApiBaseUrl = (newBaseUrl: string) => {
  apiClient.defaults.baseURL = newBaseUrl;
};

// Demographics API functions - Updated for DynamoDB compatibility
export const demographicsApi = {
  // Get comprehensive demographics data for a poll - Updated to use enhanced public API
  getDemographics: async (pollNumber: string) => {
    const response = await apiClient.get(`/api/public/polls/${pollNumber}/demographics`);
    return response.data;
  },

  // Get age breakdown data
  getAgeBreakdown: async (pollNumber: string, optionText?: string, genderFilter?: string) => {
    const params = new URLSearchParams();
    if (optionText) params.append('optionText', optionText);
    if (genderFilter) params.append('genderFilter', genderFilter);
    const response = await apiClient.get(`/api/public/polls/${pollNumber}/demographics/breakdown?type=age&${params}`);
    return response.data;
  },

  // Get location breakdown data
  getLocationBreakdown: async (pollNumber: string, optionText?: string, genderFilter?: string) => {
    const params = new URLSearchParams();
    if (optionText) params.append('optionText', optionText);
    if (genderFilter) params.append('genderFilter', genderFilter);
    const response = await apiClient.get(`/api/public/polls/${pollNumber}/demographics/breakdown?type=location&${params}`);
    return response.data;
  },

  // Get ethnicity breakdown data
  getEthnicityBreakdown: async (pollNumber: string, optionText?: string, genderFilter?: string) => {
    const params = new URLSearchParams();
    if (optionText) params.append('optionText', optionText);
    if (genderFilter) params.append('genderFilter', genderFilter);
    const response = await apiClient.get(`/api/public/polls/${pollNumber}/demographics/breakdown?type=ethnicity&${params}`);
    return response.data;
  },

  // Get HeatMap data with optimized performance
  getHeatMapData: async (pollNumber: string, params: {
    batchSize?: number;
    offset?: number;
    fullLoad?: boolean;
    zoom?: number;
    date?: string;
  }) => {
    const queryParams = new URLSearchParams();
    if (params.batchSize) queryParams.append('batchSize', params.batchSize.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());
    if (params.fullLoad) queryParams.append('fullLoad', params.fullLoad.toString());
    if (params.zoom) queryParams.append('zoom', params.zoom.toString());
    if (params.date) queryParams.append('date', params.date);

    const response = await apiClient.get(`/public/polls/${pollNumber}/heat-map?${queryParams}`);
    return response.data;
  }
};

// Poll API functions with location filtering support
export const pollApi = {
  // Get poll data with location filtering
  getPoll: async (pollNumber: string) => {
    const response = await apiClient.get(`/polls/${pollNumber}`);
    return response.data;
  },

  // Get public poll data (always filtered by location)
  getPublicPoll: async (pollNumber: string) => {
    const response = await apiClient.get(`/public/polls/${pollNumber}`);
    return response.data;
  },

  // Get location filter statistics
  getLocationFilterStats: async (pollNumber: string) => {
    const response = await apiClient.get(`/polls/${pollNumber}/location-filter-stats`);
    return response.data;
  }
};

// Filter API functions for advanced analytics
export const filterApi = {
  // Create a new filter
  createFilter: async (pollNumber: string, locationFilter: string, filterMode: 'include' | 'exclude' = 'include') => {
    const response = await apiClient.post(`/polls/${pollNumber}/filters`, {
      locationFilter,
      filterMode
    });
    return response.data;
  },

  // Remove an existing filter
  removeFilter: async (pollNumber: string, filterKey: string) => {
    const response = await apiClient.delete(`/polls/${pollNumber}/filters`, {
      data: { filterKey }
    });
    return response.data;
  }
}; 
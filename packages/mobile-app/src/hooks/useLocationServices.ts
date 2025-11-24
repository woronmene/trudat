import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export function useLocationServices() {
  const [isLocationEnabled, setIsLocationEnabled] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkLocationServices = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setIsLocationEnabled(status === 'granted');
      } catch (error) {
        console.error('Error checking location services:', error);
        setIsLocationEnabled(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkLocationServices();
  }, []);

  return { isLocationEnabled, isLoading };
} 
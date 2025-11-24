import { useState, useEffect } from 'react';
import * as Location from 'expo-location';

export function useLocation() {
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [isLocationEnabled, setIsLocationEnabled] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getLocation = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Request permissions
        const { status } = await Location.requestForegroundPermissionsAsync();
        setIsLocationEnabled(status === 'granted');

        if (status !== 'granted') {
          setError('Location permission denied');
          return;
        }

        // Get current position
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        });

        setLocation(currentLocation);
      } catch (err) {
        console.error('Error getting location:', err);
        setError(err instanceof Error ? err.message : 'Failed to get location');
      } finally {
        setIsLoading(false);
      }
    };

    getLocation();
  }, []);

  const refreshLocation = async () => {
    try {
      setError(null);
      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5000,
        distanceInterval: 10,
      });
      setLocation(currentLocation);
    } catch (err) {
      console.error('Error refreshing location:', err);
      setError(err instanceof Error ? err.message : 'Failed to refresh location');
    }
  };

  return {
    location,
    isLocationEnabled,
    isLoading,
    error,
    refreshLocation,
    coordinates: location ? {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    } : null,
  };
} 
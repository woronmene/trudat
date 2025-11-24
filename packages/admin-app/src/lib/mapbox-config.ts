// Mapbox Configuration for TruDat
// Centralized configuration for Mapbox integration

export const MAPBOX_CONFIG = {
  // Mapbox Access Token - Set this in your environment variables
  accessToken: process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN || '',
  
  // Map Styles
  styles: {
    streets: 'mapbox://styles/mapbox/streets-v12',
    light: 'mapbox://styles/mapbox/light-v11',
    dark: 'mapbox://styles/mapbox/dark-v11',
    satellite: 'mapbox://styles/mapbox/satellite-v9',
    satelliteStreets: 'mapbox://styles/mapbox/satellite-streets-v12',
    navigation: 'mapbox://styles/mapbox/navigation-day-v1',
    navigationNight: 'mapbox://styles/mapbox/navigation-night-v1',
    outdoors: 'mapbox://styles/mapbox/outdoors-v12',
  },
  
  // Default map settings
  defaults: {
    center: [6.5244, 3.3792], // Lagos, Nigeria
    zoom: 11,
    minZoom: 2,
    maxZoom: 18,
  },
  
  // Custom TruDat map style (if you want to create a custom style)
  customStyle: {
    // You can create a custom style in Mapbox Studio and use its URL here
    // Example: 'mapbox://styles/yourusername/yourcustomstyle'
    url: process.env.NEXT_PUBLIC_MAPBOX_CUSTOM_STYLE || '',
  },
  
  // Heatmap settings
  heatmap: {
    // Default radius for heatmap points
    defaultRadius: 20,
    // Maximum radius for heatmap points
    maxRadius: 100,
    // Minimum radius for heatmap points
    minRadius: 5,
    // Default opacity for heatmap points
    defaultOpacity: 0.7,
    // Maximum opacity for heatmap points
    maxOpacity: 0.9,
  },
  
  // Circle marker settings
  circleMarkers: {
    // Default radius for circle markers
    defaultRadius: 8,
    // Scale factor for vote count
    voteCountScale: 2,
    // Default opacity
    defaultOpacity: 0.6,
    // Default weight (border)
    defaultWeight: 1,
  },
  
  // Performance settings
  performance: {
    // Maximum number of markers to render at once
    maxMarkers: 1000,
    // Cluster radius for grouping nearby markers
    clusterRadius: 50,
    // Enable clustering for better performance
    enableClustering: true,
    // Throttle map updates (ms)
    updateThrottle: 100,
  },
  
  // Attribution
  attribution: '© Mapbox © OpenStreetMap contributors',
};

// Mapbox tile URL generator
export const getMapboxTileUrl = (style: string = MAPBOX_CONFIG.styles.streets): string => {
  return `https://api.mapbox.com/styles/v1/mapbox/${style.split('/').pop()}/tiles/{z}/{x}/{y}?access_token=${MAPBOX_CONFIG.accessToken}`;
};

// Mapbox geocoding URL generator
export const getMapboxGeocodingUrl = (query: string): string => {
  return `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_CONFIG.accessToken}&limit=5`;
};

// Mapbox reverse geocoding URL generator
export const getMapboxReverseGeocodingUrl = (lng: number, lat: number): string => {
  return `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_CONFIG.accessToken}&types=country,region,place`;
};

// Validate Mapbox configuration
export const validateMapboxConfig = (): boolean => {
  if (!MAPBOX_CONFIG.accessToken) {
    console.error('Mapbox access token is not configured. Please set NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN environment variable.');
    return false;
  }
  return true;
};

// Get fallback tile URL if Mapbox is not available
export const getFallbackTileUrl = (): string => {
  return 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
};

// Mapbox style selector for different use cases
export const getMapStyleForUseCase = (useCase: 'heatmap' | 'voting' | 'analytics' | 'travel' | 'general'): string => {
  switch (useCase) {
    case 'heatmap':
      return MAPBOX_CONFIG.styles.light; // Light background for better heatmap visibility
    case 'voting':
      return MAPBOX_CONFIG.styles.streets; // Standard streets for voting locations
    case 'analytics':
      return MAPBOX_CONFIG.styles.light; // Clean light style for analytics
    case 'travel':
      return MAPBOX_CONFIG.styles.navigation; // Navigation style for travel patterns
    case 'general':
    default:
      return MAPBOX_CONFIG.styles.streets; // Default streets style
  }
};

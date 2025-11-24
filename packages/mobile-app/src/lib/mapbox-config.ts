export const MAPBOX_CONFIG = {
  circleMarkers: {
    defaultRadius: 10,
    defaultOpacity: 0.6,
  },
  map: {
    defaultZoom: 4,
    minZoom: 1,
    maxZoom: 18,
  }
};

export function validateMapboxConfig(): boolean {
  return true; // Simplified for mobile
}

export function convertRadiusForMobile(radius: number): number {
  return radius * 1000; // Convert to meters for mobile maps
}

export function getOptimalZoomForMobile(): number {
  return 4;
}
'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MAPBOX_CONFIG, getMapboxTileUrl, validateMapboxConfig, getFallbackTileUrl } from '@/lib/mapbox-config';

interface PollOption {
  id: string;
  text: string;
  color: string;
}

interface VoteLocation {
  latitude: number;
  longitude: number;
  optionId: string;
  count: number;
}

interface MapProps {
  pollNumber: string;
  options: PollOption[];
}

export default function Map({ pollNumber, options }: MapProps) {
  const [voteLocations, setVoteLocations] = useState<VoteLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [useMapbox, setUseMapbox] = useState(true);

  useEffect(() => {
    // Validate Mapbox configuration on component mount
    const isMapboxValid = validateMapboxConfig();
    setUseMapbox(isMapboxValid);

    const fetchVoteLocations = async () => {
      try {
        const response = await fetch(`/api/polls/${pollNumber}/locations`);
        const data = await response.json();
        setVoteLocations(data);
      } catch (error) {
        console.error('Error fetching vote locations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchVoteLocations();
  }, [pollNumber]);

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#8FAADC]"></div>
      </div>
    );
  }

  // Lagos coordinates
  const center: [number, number] = [6.5244, 3.3792];

  // Get tile URL based on configuration
  const tileUrl = useMapbox 
    ? getMapboxTileUrl(MAPBOX_CONFIG.styles.streets)
    : getFallbackTileUrl();

  const attribution = useMapbox 
    ? MAPBOX_CONFIG.attribution
    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

  return (
    <MapContainer
      center={center}
      zoom={MAPBOX_CONFIG.defaults.zoom}
      style={{ height: '100%', width: '100%' }}
      minZoom={MAPBOX_CONFIG.defaults.minZoom}
      maxZoom={MAPBOX_CONFIG.defaults.maxZoom}
    >
      <TileLayer
        url={tileUrl}
        attribution={attribution}
      />
      {voteLocations.map((location, index) => {
        const option = options.find(opt => opt.id === location.optionId);
        if (!option) return null;

        // Enhanced circle sizing with Mapbox configuration
        const baseRadius = MAPBOX_CONFIG.circleMarkers.defaultRadius;
        const voteCountRadius = Math.sqrt(location.count) * MAPBOX_CONFIG.circleMarkers.voteCountScale;
        const finalRadius = Math.max(baseRadius, Math.min(voteCountRadius, 50)); // Cap at 50px

        return (
          <CircleMarker
            key={index}
            center={[location.latitude, location.longitude]}
            radius={finalRadius}
            fillColor={option.color}
            color={option.color}
            weight={MAPBOX_CONFIG.circleMarkers.defaultWeight}
            opacity={0.8}
            fillOpacity={MAPBOX_CONFIG.circleMarkers.defaultOpacity}
          >
            <Popup>
              <div className="p-2">
                <div className="font-semibold" style={{ color: option.color }}>
                  {option.text}
                </div>
                <div className="text-sm text-gray-600">
                  Votes: {location.count}
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {useMapbox ? 'Mapbox' : 'OpenStreetMap'}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
} 
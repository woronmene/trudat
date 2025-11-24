import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons in Leaflet
const icon = L.icon({
  iconUrl: '/marker-icon.png',
  iconRetinaUrl: '/marker-icon-2x.png',
  shadowUrl: '/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

interface Location {
  latitude: number;
  longitude: number;
  location: string;
  country: string;
  pollId: string;
  pollTitle: string;
}

interface TravelPattern {
  date: string;
  locations: Location[];
  totalVotes: number;
  countries: string[];
}

interface TravelPatternMapProps {
  pollNumber: string;
  startDate: Date;
  endDate: Date;
}

const TravelPatternMap: React.FC<TravelPatternMapProps> = ({ pollNumber, startDate, endDate }) => {
  const [travelPatterns, setTravelPatterns] = useState<TravelPattern[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTravelPatterns = async () => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        if (pollNumber) params.append('pollNumber', pollNumber);
        if (startDate) params.append('startDate', startDate.toISOString().split('T')[0]);
        if (endDate) params.append('endDate', endDate.toISOString().split('T')[0]);

        const response = await fetch(`/api/analytics/travel-patterns?${params.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch travel patterns');
        
        const data = await response.json();
        setTravelPatterns(data.travelPatterns);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchTravelPatterns();
  }, [pollNumber, startDate, endDate]);

  if (loading) return <div>Loading travel patterns...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!travelPatterns.length) return <div>No travel data available</div>;

  // Calculate bounds for the map
  const allLocations = travelPatterns.flatMap(pattern => pattern.locations);
  const bounds = L.latLngBounds(allLocations.map(loc => [loc.latitude, loc.longitude]));

  return (
    <div className="w-full h-[600px]">
      <MapContainer
        bounds={bounds}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {travelPatterns.map((pattern, patternIndex) => (
          <React.Fragment key={pattern.date}>
            {pattern.locations.map((location, locationIndex) => (
              <Marker
                key={`${pattern.date}-${locationIndex}`}
                position={[location.latitude, location.longitude]}
                icon={icon}
              >
                <Popup>
                  <div>
                    <h3 className="font-bold">{location.location}</h3>
                    <p>Country: {location.country}</p>
                    <p>Date: {pattern.date}</p>
                    <p>Poll: {location.pollTitle}</p>
                  </div>
                </Popup>
              </Marker>
            ))}
            
            {/* Draw lines between locations in chronological order */}
            {pattern.locations.length > 1 && (
              <Polyline
                positions={pattern.locations.map(loc => [loc.latitude, loc.longitude])}
                color={patternIndex % 2 === 0 ? '#FF6B6B' : '#4ECDC4'}
                weight={2}
                opacity={0.7}
              />
            )}
          </React.Fragment>
        ))}
      </MapContainer>
    </div>
  );
};

export default TravelPatternMap; 
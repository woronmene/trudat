'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card } from '@/components/ui/card';
import { ComposedChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface MapData {
  location: string;
  latitude: number;
  longitude: number;
  value: number;
  timestamp?: Date;
  pollTitle?: string;
}

interface MapProps {
  data: MapData[];
  height?: number;
  platform?: 'web' | 'app';
  showPath?: boolean;
}

const Map: React.FC<MapProps> = ({ data, height = 400, platform = 'web', showPath = false }) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map
    mapRef.current = L.map(mapContainerRef.current).setView([0, 0], 2);

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(mapRef.current);

    // Add markers
    const markers: L.Marker[] = [];
    const pathPoints: L.LatLng[] = [];

    data.forEach((point, index) => {
      const marker = L.marker([point.latitude, point.longitude])
        .bindPopup(`
          <div>
            <strong>${point.location}</strong><br/>
            ${point.pollTitle ? `Poll: ${point.pollTitle}<br/>` : ''}
            ${point.timestamp ? `Time: ${new Date(point.timestamp).toLocaleString()}` : ''}
          </div>
        `);

      markers.push(marker);
      pathPoints.push(L.latLng(point.latitude, point.longitude));

      // Add marker to map
      marker.addTo(mapRef.current!);
    });

    // Add path if enabled and we have multiple points
    if (showPath && pathPoints.length > 1) {
      const path = L.polyline(pathPoints, {
        color: '#FF6B6B',
        weight: 3,
        opacity: 0.7
      }).addTo(mapRef.current!);

      // Fit bounds to show all markers and path
      const bounds = L.latLngBounds(pathPoints);
      mapRef.current.fitBounds(bounds);
    } else if (markers.length > 0) {
      // Fit bounds to show all markers
      const bounds = L.latLngBounds(markers.map(m => m.getLatLng()));
      mapRef.current.fitBounds(bounds);
    }

    // Cleanup
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
      }
    };
  }, [data, showPath]);

  return (
    <div 
      ref={mapContainerRef} 
      style={{ 
        height: `${height}px`,
        width: '100%',
        borderRadius: '0.5rem',
        overflow: 'hidden'
      }} 
    />
  );
};

export default Map;

interface MapProps {
  data: Array<{
    location: string;
    latitude: number;
    longitude: number;
    value: number;
  }>;
  height: number;
  platform: 'web' | 'app';
}

export function MapChart({ data, height, platform }: MapProps) {
  // Transform data for the bar chart
  const chartData = data.map(item => ({
    name: item.location,
    value: item.value * 100,
    sentiment: item.value > 0.7 ? 'positive' : item.value > 0.3 ? 'neutral' : 'negative'
  }));

  return (
    <Card className="w-full" style={{ height }}>
      <div className="p-4">
        <h3 className="text-lg font-semibold mb-4">Geographic Distribution</h3>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis label={{ value: 'Sentiment Score (%)', angle: -90, position: 'insideLeft' }} />
              <Tooltip 
                formatter={(value: number) => [`${value.toFixed(1)}%`, 'Sentiment Score']}
                labelFormatter={(label) => `Location: ${label}`}
              />
              <Bar 
                dataKey="value" 
                fill="#8884d8"
                name="Sentiment Score"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-4">
          {data.slice(0, 6).map((point, index) => (
            <div key={index} className="text-center">
              <div className="text-sm font-medium">{point.location}</div>
              <div className={`text-xs ${
                point.value > 0.7 ? 'text-green-500' :
                point.value > 0.3 ? 'text-yellow-500' :
                'text-red-500'
              }`}>
                {(point.value * 100).toFixed(0)}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
} 
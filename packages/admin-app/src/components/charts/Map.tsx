'use client';

import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface MapProps {
  data?: any[];
  height?: string;
}

export default function Map({ data = [], height = '400px' }: MapProps) {
  return (
    <div style={{ height, width: '100%' }}>
      <MapContainer
        center={[0, 0] as LatLngExpression}
        zoom={2}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {data.map((item, index) => (
          <Marker key={index} position={[item.lat || 0, item.lng || 0]}>
            <Popup>
              <div>
                <h3>{item.title || 'Location'}</h3>
                <p>{item.description || 'No description available'}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

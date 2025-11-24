import React from 'react';

interface TimeBarProps {
  poll: any;
  pollNumber: string;
  userLevel: number;
  isLoggedIn: boolean;
  startDate: Date;
  endDate: Date;
  currentDate: Date;
  onMarkersUpdate?: (markers: any[]) => void;
  isLocationFiltered?: boolean;
  locationFilter?: string | null;
  filterMode?: 'include' | 'exclude';
  onDateChange?: (date: Date, selectedMarkerIndex?: number) => void;
  isPollCreator?: boolean;
  isShared?: boolean;
  isFullscreen?: boolean;
}

const baseMarkers = [
  { label: 'Poll Created', position: 0 },
  { label: 'Today', position: 100 },
];

const TimeBar: React.FC<TimeBarProps> = (props) => (
  <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '2rem', background: '#222', padding: '1rem', borderRadius: '8px' }}>
    {baseMarkers.map(marker => (
      <div key={marker.label} style={{ color: 'white', fontWeight: 'bold' }}>
        {marker.label} ({marker.position}%)
      </div>
    ))}
  </div>
);

export default TimeBar; 
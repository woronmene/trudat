import { TimeBarMarker } from './timebar-utils';

export function extractAnalyticsFromMarkers(
  markers: TimeBarMarker[],
  date: Date,
  filter?: string,
  poll?: any
): any | null {
  // Find marker for the given date
  const marker = markers.find(m => {
    const markerDate = new Date(m.date);
    return markerDate.toDateString() === date.toDateString();
  });

  if (!marker) return null;

  return {
    totalUniqueVotes: marker.analytics?.uniqueVoters || 0,
    totalVotes: marker.analytics?.totalVotes || 0,
    options: poll?.options || [],
    date: marker.date,
    filter: filter || 'glo_bal'
  };
}

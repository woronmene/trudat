export interface TimeBarMarker {
  id: string;
  date: string;
  title: string;
  description: string;
  type: string;
  significance: number;
  changeAmount: number;
  analytics?: {
    uniqueVoters: number;
    totalVotes: number;
    sentimentChanges: any;
    volatility: number;
  };
  tooltip?: any;
  eventType?: string;
  filterType?: string;
  filterInfo?: string;
}

export function formatMarkerDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

export function getMarkerPriority(marker: TimeBarMarker): number {
  return marker.significance || 0;
}
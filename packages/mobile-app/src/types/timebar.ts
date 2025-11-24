export interface TimeBarMarker {
  id: string;
  title: string;
  type: string;
  significance: number;
  changeAmount: number;
  date: string;
  description: string;
  analyticsInsights?: any;
}

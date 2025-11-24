export function validateSentimentCalculations(data: any): boolean {
  // Basic validation for sentiment calculations
  return data && typeof data === 'object';
}

export function formatSentimentAndVolatility(sentiment: number, volatility: number): string {
  return `Sentiment: ${sentiment}%, Volatility: ${volatility}%`;
}
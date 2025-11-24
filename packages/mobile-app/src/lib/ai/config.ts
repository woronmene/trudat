import OpenAI from 'openai';

export const AI_CONFIG = {
  // Anomaly Detection
  anomalyThreshold: 0.6, // 60% confidence threshold for anomaly detection
  
  // OpenAI Configuration
  openai: {
    model: "gpt-4-turbo-preview",
    temperature: 0.7,
    maxTokens: 2000,
    moderationModel: "text-moderation-latest"
  },

  // Recommendation System
  recommendation: {
    maxRecommendations: 10,
    minUserVotes: 5, // Minimum votes needed for meaningful recommendations
    similarityThreshold: 0.7,
    weightFactors: {
      userPreference: 0.4,
      popularity: 0.3,
      recency: 0.3
    }
  },

  // Content Moderation
  moderation: {
    sensitivityLevel: 0.8, // Higher value means stricter moderation
    categories: {
      hate: 0.7,
      spam: 0.8,
      violence: 0.85,
      sexual: 0.9
    },
    autoModeration: true
  },

  // Prediction System
  prediction: {
    confidenceThreshold: 0.75,
    minDataPoints: 100,
    timeWindowHours: 24,
    updateInterval: 3600 // Update predictions every hour
  }
} as const;

export const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}); 
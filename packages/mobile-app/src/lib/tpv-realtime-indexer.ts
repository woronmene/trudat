import { MongoClient } from 'mongodb';
import prisma from '@/lib/prisma';
import { invalidateTPVLocationCache } from '@/lib/tpv-location-cache';

// Use the MongoDB Atlas connection string
const MONGODB_ATLAS_URL = "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

/**
 * Real-time TPV Indexing Service
 * 
 * Automatically indexes new votes into both location-based and demographic TPV systems
 * as votes are created, ensuring real-time analytics availability.
 */

export interface VoteData {
  voteId: string;
  userId: string;
  pollNumber: string;
  optionId: string;
  latitude: number;
  longitude: number;
  createdAt: Date;
}

export class TPVRealtimeIndexer {
  private static mongoClient: MongoClient | null = null;
  private static isConnected = false;

  /**
   * Initialize MongoDB connection for TPV indexing
   */
  private static async ensureConnection(): Promise<MongoClient> {
    if (!this.mongoClient || !this.isConnected) {
      this.mongoClient = new MongoClient(MONGODB_ATLAS_URL);
      await this.mongoClient.connect();
      this.isConnected = true;
      console.log('🔗 TPVRealtimeIndexer: Connected to MongoDB Atlas');
    }
    return this.mongoClient;
  }

  /**
   * Process a new vote for real-time TPV indexing
   * Call this from vote creation endpoints
   */
  static async indexNewVote(voteData: VoteData): Promise<void> {
    try {
      console.log(`📊 TPVRealtimeIndexer: Indexing new vote ${voteData.voteId}`);

      // Process in parallel for better performance
      await Promise.all([
        this.indexLocationBasedVote(voteData),
        this.indexDemographicVote(voteData)
      ]);

      // Invalidate TPV location cache after successful indexing
      await this.invalidateLocationCache(voteData.pollNumber);

      console.log(`✅ TPVRealtimeIndexer: Successfully indexed vote ${voteData.voteId}`);
    } catch (error) {
      console.error(`❌ TPVRealtimeIndexer: Error indexing vote ${voteData.voteId}:`, error);
      // Don't throw error to avoid breaking vote creation
    }
  }

  /**
   * Invalidate TPV location cache after new vote indexing
   */
  private static async invalidateLocationCache(pollNumber: string): Promise<void> {
    try {
      // Invalidate cache for this specific poll
      await invalidateTPVLocationCache(pollNumber);
      
      // Also invalidate global cache since it aggregates all polls
      await invalidateTPVLocationCache();
      
      console.log(`🗑️ TPVRealtimeIndexer: Invalidated location cache for poll ${pollNumber}`);
    } catch (error) {
      console.error(`❌ TPVRealtimeIndexer: Error invalidating location cache:`, error);
      // Don't throw error to avoid breaking vote indexing
    }
  }

  /**
   * Index vote into location-based TPV system
   */
  private static async indexLocationBasedVote(voteData: VoteData): Promise<void> {
    try {
      const mongoClient = await this.ensureConnection();
      const db = mongoClient.db('trudat');
      const tpvVoteIndex = db.collection('TPVVoteIndex');

      // Get location data
      const locationData = this.getLocationFromCoordinates(voteData.latitude, voteData.longitude);

      // Check if user has previous votes on this poll
      const existingVotes = await tpvVoteIndex.find({
        userId: voteData.userId,
        pollNumber: voteData.pollNumber
      }).sort({ createdAt: 1 }).toArray();

      const voteSequence = existingVotes.length + 1;
      const previousVote = existingVotes[existingVotes.length - 1];
      const isSentimentChange = previousVote && previousVote.optionId !== voteData.optionId;

      // Create TPV index entry
      const tpvEntry = {
        pollNumber: voteData.pollNumber,
        userId: voteData.userId,
        optionId: voteData.optionId,
        voteId: voteData.voteId,
        
        location: {
          country: locationData.country,
          countryCode: locationData.countryCode,
          city: locationData.city,
          continent: locationData.continent,
          coordinates: {
            latitude: voteData.latitude,
            longitude: voteData.longitude
          }
        },
        
        isLatestVote: true, // Will be updated if user votes again
        voteSequence: voteSequence,
        previousOptionId: isSentimentChange ? previousVote.optionId : null,
        isSentimentChange: isSentimentChange,
        
        createdAt: voteData.createdAt,
        updatedAt: new Date(),
        indexVersion: "1.0",
        lastVerified: new Date()
      };

      // Insert new vote
      await tpvVoteIndex.insertOne(tpvEntry);

      // Update previous votes to mark them as not latest
      if (existingVotes.length > 0) {
        await tpvVoteIndex.updateMany(
          {
            userId: voteData.userId,
            pollNumber: voteData.pollNumber,
            voteId: { $ne: voteData.voteId }
          },
          {
            $set: { isLatestVote: false }
          }
        );
      }

      // Update aggregates asynchronously (don't wait for completion)
      this.updateLocationAggregatesAsync(voteData, locationData);

      console.log(`📍 TPVRealtimeIndexer: Indexed location-based vote for ${locationData.country}`);
    } catch (error) {
      console.error('❌ TPVRealtimeIndexer: Error in location-based indexing:', error);
    }
  }

  /**
   * Index vote into demographic TPV system
   */
  private static async indexDemographicVote(voteData: VoteData): Promise<void> {
    try {
      const mongoClient = await this.ensureConnection();
      const db = mongoClient.db('trudat');
      const tpvVoteIndexDemo = db.collection('TPVVoteIndexDemographic');

      // Get user demographics
      const user = await prisma.user.findUnique({
        where: { id: voteData.userId },
        select: {
          gender: true,
          dateOfBirth: true,
          userLevel: true
        }
      });

      // Process demographics
      const demographics = this.processDemographics(user);
      const locationData = this.getLocationFromCoordinates(voteData.latitude, voteData.longitude);

      // Check if user has previous votes on this poll
      const existingVotes = await tpvVoteIndexDemo.find({
        userId: voteData.userId,
        pollNumber: voteData.pollNumber
      }).sort({ createdAt: 1 }).toArray();

      const voteSequence = existingVotes.length + 1;
      const previousVote = existingVotes[existingVotes.length - 1];
      const isSentimentChange = previousVote && previousVote.optionId !== voteData.optionId;

      // Create demographic TPV index entry
      const tpvDemoEntry = {
        pollNumber: voteData.pollNumber,
        userId: voteData.userId,
        optionId: voteData.optionId,
        voteId: voteData.voteId,
        
        location: {
          country: locationData.country,
          countryCode: locationData.countryCode,
          city: locationData.city,
          continent: locationData.continent,
          coordinates: {
            latitude: voteData.latitude,
            longitude: voteData.longitude
          }
        },
        
        demographics: demographics,
        
        isLatestVote: true,
        voteSequence: voteSequence,
        previousOptionId: isSentimentChange ? previousVote.optionId : null,
        isSentimentChange: isSentimentChange,
        
        createdAt: voteData.createdAt,
        updatedAt: new Date(),
        indexVersion: "2.0",
        lastVerified: new Date()
      };

      // Insert new demographic vote
      await tpvVoteIndexDemo.insertOne(tpvDemoEntry);

      // Update previous votes to mark them as not latest
      if (existingVotes.length > 0) {
        await tpvVoteIndexDemo.updateMany(
          {
            userId: voteData.userId,
            pollNumber: voteData.pollNumber,
            voteId: { $ne: voteData.voteId }
          },
          {
            $set: { isLatestVote: false }
          }
        );
      }

      // Update demographic aggregates asynchronously
      this.updateDemographicAggregatesAsync(voteData, demographics, locationData);

      console.log(`👥 TPVRealtimeIndexer: Indexed demographic vote for ${demographics.gender}/${demographics.ageGroup}`);
    } catch (error) {
      console.error('❌ TPVRealtimeIndexer: Error in demographic indexing:', error);
    }
  }

  /**
   * Process user demographics
   */
  private static processDemographics(user: any) {
    const demographics = {
      gender: 'unknown',
      age: null,
      ageGroup: 'unknown',
      dateOfBirth: null,
      userLevel: 'unknown'
    };
    
    if (user) {
      // Process gender
      if (user.gender) {
        demographics.gender = user.gender.toLowerCase();
      }
      
      // Process age and age group
      if (user.dateOfBirth) {
        const birthDate = new Date(user.dateOfBirth);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          demographics.age = age - 1;
        } else {
          demographics.age = age;
        }
        
        demographics.dateOfBirth = birthDate;
        
        // Determine age group
        if (demographics.age < 18) {
          demographics.ageGroup = 'under_18';
        } else if (demographics.age < 25) {
          demographics.ageGroup = '18_24';
        } else if (demographics.age < 35) {
          demographics.ageGroup = '25_34';
        } else if (demographics.age < 45) {
          demographics.ageGroup = '35_44';
        } else if (demographics.age < 55) {
          demographics.ageGroup = '45_54';
        } else if (demographics.age < 65) {
          demographics.ageGroup = '55_64';
        } else {
          demographics.ageGroup = '65_plus';
        }
      }
      
      // Process user level
      if (user.userLevel) {
        demographics.userLevel = user.userLevel.toLowerCase();
      }
    }
    
    return demographics;
  }

  /**
   * Get location from coordinates
   */
  private static getLocationFromCoordinates(latitude: number, longitude: number, filterType?: 'country' | 'continent' | 'state') {
    if (!latitude || !longitude) {
      return {
        country: 'Global',
        countryCode: 'GL',
      city: null,
        continent: 'Global'
      };
    }

    // Major countries with precise boundaries
    if (latitude >= 4.27 && latitude <= 13.89 && longitude >= 2.69 && longitude <= 14.68) {
      return {
        country: 'Nigeria',
        countryCode: 'NG',
        continent: 'Africa',
        city: 'Lagos'
      };
    }
    if (latitude >= 24.52 && latitude <= 49.38 && longitude >= -124.73 && longitude <= -66.95) {
      return {
        country: 'United States',
        countryCode: 'US',
        continent: 'North America',
        city: 'New York'
      };
    }
    if (latitude >= 49.9 && latitude <= 60.85 && longitude >= -8.65 && longitude <= 1.77) {
      return {
        country: 'United Kingdom',
        countryCode: 'GB',
        continent: 'Europe',
        city: 'London'
      };
    }
    if (latitude >= 4.74 && latitude <= 11.17 && longitude >= -3.26 && longitude <= 1.20) {
      return {
        country: 'Ghana',
        countryCode: 'GH',
        continent: 'Africa',
        city: 'Accra'
      };
    }
    if (latitude >= -34.84 && latitude <= -22.13 && longitude >= 16.34 && longitude <= 32.89) {
      return {
        country: 'South Africa',
        countryCode: 'ZA',
        continent: 'Africa',
        city: 'Johannesburg'
      };
    }
    if (latitude >= -4.68 && latitude <= 5.51 && longitude >= 33.91 && longitude <= 41.91) {
      return {
        country: 'Kenya',
        countryCode: 'KE',
        continent: 'Africa',
        city: 'Nairobi'
      };
    }
    if (latitude >= 22.0 && latitude <= 31.67 && longitude >= 24.70 && longitude <= 37.0) {
      return {
        country: 'Egypt',
        countryCode: 'EG',
        continent: 'Africa',
        city: 'Cairo'
      };
    }
    if (latitude >= 27.66 && latitude <= 35.92 && longitude >= -17.02 && longitude <= -1.12) {
      return {
        country: 'Morocco',
        countryCode: 'MA',
        continent: 'Africa',
        city: 'Rabat'
      };
    }
    if (latitude >= 19.06 && latitude <= 37.09 && longitude >= -8.67 && longitude <= 11.98) {
      return {
        country: 'Algeria',
        countryCode: 'DZ',
        continent: 'Africa',
        city: 'Algiers'
      };
    }
    if (latitude >= 3.4 && latitude <= 14.89 && longitude >= 32.99 && longitude <= 47.99) {
      return {
        country: 'Ethiopia',
        countryCode: 'ET',
        continent: 'Africa',
        city: 'Addis Ababa'
      };
    }
    if (latitude >= -11.75 && latitude <= -0.99 && longitude >= 29.34 && longitude <= 40.32) {
      return {
        country: 'Tanzania',
        countryCode: 'TZ',
        continent: 'Africa',
        city: 'Dodoma'
      };
    }
    if (latitude >= -1.48 && latitude <= 4.23 && longitude >= 29.57 && longitude <= 35.04) {
      return {
        country: 'Uganda',
        countryCode: 'UG',
        continent: 'Africa',
        city: 'Kampala'
      };
    }
    if (latitude >= -2.84 && latitude <= -1.05 && longitude >= 28.86 && longitude <= 30.90) {
      return {
        country: 'Rwanda',
        countryCode: 'RW',
        continent: 'Africa',
        city: 'Kigali'
      };
    }
    if (latitude >= 22.0 && latitude <= 26.0 && longitude >= 51.0 && longitude <= 57.0) {
      return {
        country: 'United Arab Emirates',
        countryCode: 'AE',
        continent: 'Asia',
        city: 'Abu Dhabi'
      };
    }
    if (latitude >= -44.0 && latitude <= -10.0 && longitude >= 113.0 && longitude <= 154.0) {
      return {
        country: 'Australia',
        countryCode: 'AU',
        continent: 'Oceania',
        city: 'Canberra'
      };
    }
    
    // Additional Oceania countries
    if (latitude >= -20.7 && latitude <= -16.0 && longitude >= 177.0 && longitude <= -178.1) {
      return {
        country: 'Fiji',
        countryCode: 'FJ',
        continent: 'Oceania',
        city: 'Suva'
      };
    }
    if (latitude >= -4.7 && latitude <= 4.7 && longitude >= -174.5 && longitude <= 150.2) {
      return {
        country: 'Kiribati',
        countryCode: 'KI',
        continent: 'Oceania',
        city: 'Tarawa'
      };
    }
    if (latitude >= 4.6 && latitude <= 14.7 && longitude >= 160.8 && longitude <= 172.0) {
      return {
        country: 'Marshall Islands',
        countryCode: 'MH',
        continent: 'Oceania',
        city: 'Majuro'
      };
    }
    if (latitude >= 1.0 && latitude <= 10.1 && longitude >= 137.3 && longitude <= 163.0) {
      return {
        country: 'Micronesia',
        countryCode: 'FM',
        continent: 'Oceania',
        city: 'Palikir'
      };
    }
    if (latitude >= -0.6 && latitude <= -0.5 && longitude >= 166.9 && longitude <= 167.0) {
      return {
        country: 'Nauru',
        countryCode: 'NR',
        continent: 'Oceania',
        city: 'Yaren'
      };
    }
    if (latitude >= -47.3 && latitude <= -34.4 && longitude >= 166.5 && longitude <= 178.5) {
      return {
        country: 'New Zealand',
        countryCode: 'NZ',
        continent: 'Oceania',
        city: 'Wellington'
      };
    }
    if (latitude >= 2.9 && latitude <= 8.2 && longitude >= 131.1 && longitude <= 134.7) {
      return {
        country: 'Palau',
        countryCode: 'PW',
        continent: 'Oceania',
        city: 'Ngerulmud'
      };
    }
    if (latitude >= -12.0 && latitude <= -0.3 && longitude >= 140.8 && longitude <= 159.9) {
      return {
        country: 'Papua New Guinea',
        countryCode: 'PG',
        continent: 'Oceania',
        city: 'Port Moresby'
      };
    }
    if (latitude >= -14.1 && latitude <= -13.4 && longitude >= -172.8 && longitude <= -171.4) {
      return {
        country: 'Samoa',
        countryCode: 'WS',
        continent: 'Oceania',
        city: 'Apia'
      };
    }
    if (latitude >= -11.9 && latitude <= -5.3 && longitude >= 155.5 && longitude <= 166.9) {
      return {
        country: 'Solomon Islands',
        countryCode: 'SB',
        continent: 'Oceania',
        city: 'Honiara'
      };
    }
    if (latitude >= -25.7 && latitude <= -15.6 && longitude >= -179.1 && longitude <= -173.9) {
      return {
        country: 'Tonga',
        countryCode: 'TO',
        continent: 'Oceania',
        city: 'Nuku\'alofa'
      };
    }
    if (latitude >= -10.8 && latitude <= -5.6 && longitude >= 176.0 && longitude <= 179.9) {
      return {
        country: 'Tuvalu',
        countryCode: 'TV',
        continent: 'Oceania',
        city: 'Funafuti'
      };
    }
    if (latitude >= -20.3 && latitude <= -13.1 && longitude >= 166.5 && longitude <= 170.2) {
      return {
        country: 'Vanuatu',
        countryCode: 'VU',
        continent: 'Oceania',
        city: 'Port Vila'
      };
    }
    if (latitude >= 24.0 && latitude <= 46.0 && longitude >= 122.0 && longitude <= 146.0) {
      return {
        country: 'Japan',
        countryCode: 'JP',
        continent: 'Asia',
        city: 'Tokyo'
      };
    }
    
    // Major Asian countries
    if (latitude >= 18.0 && latitude <= 54.0 && longitude >= 73.0 && longitude <= 135.0) {
      return {
        country: 'China',
        countryCode: 'CN',
        continent: 'Asia',
        city: 'Beijing'
      };
    }
    if (latitude >= 6.0 && latitude <= 37.0 && longitude >= 68.0 && longitude <= 97.0) {
      return {
        country: 'India',
        countryCode: 'IN',
        continent: 'Asia',
        city: 'New Delhi'
      };
    }
    if (latitude >= -11.0 && latitude <= 6.0 && longitude >= 95.0 && longitude <= 141.0) {
      return {
        country: 'Indonesia',
        countryCode: 'ID',
        continent: 'Asia',
        city: 'Jakarta'
      };
    }
    if (latitude >= 23.0 && latitude <= 37.0 && longitude >= 60.0 && longitude <= 78.0) {
      return {
        country: 'Pakistan',
        countryCode: 'PK',
        continent: 'Asia',
        city: 'Islamabad'
      };
    }
    if (latitude >= 20.0 && latitude <= 27.0 && longitude >= 88.0 && longitude <= 93.0) {
      return {
        country: 'Bangladesh',
        countryCode: 'BD',
        continent: 'Asia',
        city: 'Dhaka'
      };
    }
    if (latitude >= 4.0 && latitude <= 21.0 && longitude >= 116.0 && longitude <= 127.0) {
      return {
        country: 'Philippines',
        countryCode: 'PH',
        continent: 'Asia',
        city: 'Manila'
      };
    }
    if (latitude >= 8.0 && latitude <= 23.0 && longitude >= 102.0 && longitude <= 110.0) {
      return {
        country: 'Vietnam',
        countryCode: 'VN',
        continent: 'Asia',
        city: 'Hanoi'
      };
    }
    if (latitude >= 5.0 && latitude <= 21.0 && longitude >= 97.0 && longitude <= 106.0) {
      return {
        country: 'Thailand',
        countryCode: 'TH',
        continent: 'Asia',
        city: 'Bangkok'
      };
    }
    if (latitude >= 33.0 && latitude <= 39.0 && longitude >= 124.0 && longitude <= 132.0) {
      return {
        country: 'South Korea',
        countryCode: 'KR',
        continent: 'Asia',
        city: 'Seoul'
      };
    }
    if (latitude >= 0.0 && latitude <= 7.0 && longitude >= 99.0 && longitude <= 120.0) {
      return {
        country: 'Malaysia',
        countryCode: 'MY',
        continent: 'Asia',
        city: 'Kuala Lumpur'
      };
    }
    
    // Major European countries
    if (latitude >= 47.0 && latitude <= 55.0 && longitude >= 5.0 && longitude <= 15.0) {
      return {
        country: 'Germany',
        countryCode: 'DE',
        continent: 'Europe',
        city: 'Berlin'
      };
    }
    if (latitude >= 41.0 && latitude <= 51.0 && longitude >= -5.0 && longitude <= 10.0) {
      return {
        country: 'France',
        countryCode: 'FR',
        continent: 'Europe',
        city: 'Paris'
      };
    }
    if (latitude >= 36.0 && latitude <= 47.0 && longitude >= 6.0 && longitude <= 19.0) {
      return {
        country: 'Italy',
        countryCode: 'IT',
        continent: 'Europe',
        city: 'Rome'
      };
    }
    if (latitude >= 36.0 && latitude <= 44.0 && longitude >= -9.0 && longitude <= 4.0) {
      return {
        country: 'Spain',
        countryCode: 'ES',
        continent: 'Europe',
        city: 'Madrid'
      };
    }
    if (latitude >= 49.0 && latitude <= 55.0 && longitude >= 14.0 && longitude <= 24.0) {
      return {
        country: 'Poland',
        countryCode: 'PL',
        continent: 'Europe',
        city: 'Warsaw'
      };
    }
    if (latitude >= 51.0 && latitude <= 54.0 && longitude >= 3.0 && longitude <= 7.0) {
      return {
        country: 'Netherlands',
        countryCode: 'NL',
        continent: 'Europe',
        city: 'Amsterdam'
      };
    }
    if (latitude >= 49.0 && latitude <= 52.0 && longitude >= 2.0 && longitude <= 6.0) {
      return {
        country: 'Belgium',
        countryCode: 'BE',
        continent: 'Europe',
        city: 'Brussels'
      };
    }
    if (latitude >= 45.0 && latitude <= 48.0 && longitude >= 5.0 && longitude <= 11.0) {
      return {
        country: 'Switzerland',
        countryCode: 'CH',
        continent: 'Europe',
        city: 'Bern'
      };
    }
    if (latitude >= 46.0 && latitude <= 49.0 && longitude >= 9.0 && longitude <= 17.0) {
      return {
        country: 'Austria',
        countryCode: 'AT',
        continent: 'Europe',
        city: 'Vienna'
      };
    }
    if (latitude >= 55.0 && latitude <= 69.0 && longitude >= 11.0 && longitude <= 24.0) {
      return {
        country: 'Sweden',
        countryCode: 'SE',
        continent: 'Europe',
        city: 'Stockholm'
      };
    }
    if (latitude >= 58.0 && latitude <= 71.0 && longitude >= 4.0 && longitude <= 31.0) {
      return {
        country: 'Norway',
        countryCode: 'NO',
        continent: 'Europe',
        city: 'Oslo'
      };
    }
    if (latitude >= 54.0 && latitude <= 58.0 && longitude >= 8.0 && longitude <= 15.0) {
      return {
        country: 'Denmark',
        countryCode: 'DK',
        continent: 'Europe',
        city: 'Copenhagen'
      };
    }
    if (latitude >= 60.0 && latitude <= 70.0 && longitude >= 20.0 && longitude <= 31.0) {
      return {
        country: 'Finland',
        countryCode: 'FI',
        continent: 'Europe',
        city: 'Helsinki'
      };
    }
    if (latitude >= 36.0 && latitude <= 42.0 && longitude >= -10.0 && longitude <= -6.0) {
      return {
        country: 'Portugal',
        countryCode: 'PT',
        continent: 'Europe',
        city: 'Lisbon'
      };
    }
    if (latitude >= 35.0 && latitude <= 42.0 && longitude >= 19.0 && longitude <= 30.0) {
      return {
        country: 'Greece',
        countryCode: 'GR',
        continent: 'Europe',
        city: 'Athens'
      };
    }
    if (latitude >= 45.0 && latitude <= 53.0 && longitude >= 22.0 && longitude <= 40.0) {
      return {
        country: 'Ukraine',
        countryCode: 'UA',
        continent: 'Europe',
        city: 'Kyiv'
      };
    }
    if (latitude >= 41.0 && latitude <= 82.0 && longitude >= 19.0 && longitude <= 169.0) {
      return {
        country: 'Russia',
        countryCode: 'RU',
        continent: 'Europe',
        city: 'Moscow'
      };
    }
    
    // Additional European countries
    if (latitude >= 39.6 && latitude <= 42.7 && longitude >= 19.1 && longitude <= 21.1) {
      return {
        country: 'Albania',
        countryCode: 'AL',
        continent: 'Europe',
        city: 'Tirana'
      };
    }
    if (latitude >= 42.4 && latitude <= 42.7 && longitude >= 1.4 && longitude <= 1.8) {
      return {
        country: 'Andorra',
        countryCode: 'AD',
        continent: 'Europe',
        city: 'Andorra la Vella'
      };
    }
    if (latitude >= 51.0 && latitude <= 56.0 && longitude >= 23.0 && longitude <= 33.0) {
      return {
        country: 'Belarus',
        countryCode: 'BY',
        continent: 'Europe',
        city: 'Minsk'
      };
    }
    if (latitude >= 42.6 && latitude <= 45.3 && longitude >= 15.7 && longitude <= 19.6) {
      return {
        country: 'Bosnia and Herzegovina',
        countryCode: 'BA',
        continent: 'Europe',
        city: 'Sarajevo'
      };
    }
    if (latitude >= 41.2 && latitude <= 44.2 && longitude >= 22.4 && longitude <= 28.6) {
      return {
        country: 'Bulgaria',
        countryCode: 'BG',
        continent: 'Europe',
        city: 'Sofia'
      };
    }
    if (latitude >= 42.4 && latitude <= 46.5 && longitude >= 13.5 && longitude <= 19.4) {
      return {
        country: 'Croatia',
        countryCode: 'HR',
        continent: 'Europe',
        city: 'Zagreb'
      };
    }
    if (latitude >= 48.6 && latitude <= 51.1 && longitude >= 12.1 && longitude <= 18.9) {
      return {
        country: 'Czech Republic',
        countryCode: 'CZ',
        continent: 'Europe',
        city: 'Prague'
      };
    }
    if (latitude >= 57.5 && latitude <= 59.7 && longitude >= 21.8 && longitude <= 28.2) {
      return {
        country: 'Estonia',
        countryCode: 'EE',
        continent: 'Europe',
        city: 'Tallinn'
      };
    }
    if (latitude >= 45.7 && latitude <= 48.6 && longitude >= 16.1 && longitude <= 22.9) {
      return {
        country: 'Hungary',
        countryCode: 'HU',
        continent: 'Europe',
        city: 'Budapest'
      };
    }
    if (latitude >= 63.4 && latitude <= 66.6 && longitude >= -24.5 && longitude <= -13.5) {
      return {
        country: 'Iceland',
        countryCode: 'IS',
        continent: 'Europe',
        city: 'Reykjavik'
      };
    }
    if (latitude >= 51.4 && latitude <= 55.4 && longitude >= -10.5 && longitude <= -5.9) {
      return {
        country: 'Ireland',
        countryCode: 'IE',
        continent: 'Europe',
        city: 'Dublin'
      };
    }
    if (latitude >= 41.8 && latitude <= 43.3 && longitude >= 20.1 && longitude <= 21.8) {
      return {
        country: 'Kosovo',
        countryCode: 'XK',
        continent: 'Europe',
        city: 'Pristina'
      };
    }
    if (latitude >= 55.7 && latitude <= 58.1 && longitude >= 20.7 && longitude <= 28.2) {
      return {
        country: 'Latvia',
        countryCode: 'LV',
        continent: 'Europe',
        city: 'Riga'
      };
    }
    if (latitude >= 47.0 && latitude <= 47.3 && longitude >= 9.4 && longitude <= 9.6) {
      return {
        country: 'Liechtenstein',
        countryCode: 'LI',
        continent: 'Europe',
        city: 'Vaduz'
      };
    }
    if (latitude >= 53.9 && latitude <= 56.4 && longitude >= 20.9 && longitude <= 26.8) {
      return {
        country: 'Lithuania',
        countryCode: 'LT',
        continent: 'Europe',
        city: 'Vilnius'
      };
    }
    if (latitude >= 49.4 && latitude <= 50.2 && longitude >= 5.7 && longitude <= 6.5) {
      return {
        country: 'Luxembourg',
        countryCode: 'LU',
        continent: 'Europe',
        city: 'Luxembourg'
      };
    }
    if (latitude >= 35.8 && latitude <= 36.1 && longitude >= 14.2 && longitude <= 14.6) {
      return {
        country: 'Malta',
        countryCode: 'MT',
        continent: 'Europe',
        city: 'Valletta'
      };
    }
    if (latitude >= 45.5 && latitude <= 48.5 && longitude >= 26.6 && longitude <= 30.2) {
      return {
        country: 'Moldova',
        countryCode: 'MD',
        continent: 'Europe',
        city: 'Chișinău'
      };
    }
    if (latitude >= 43.7 && latitude <= 43.8 && longitude >= 7.4 && longitude <= 7.4) {
      return {
        country: 'Monaco',
        countryCode: 'MC',
        continent: 'Europe',
        city: 'Monaco'
      };
    }
    if (latitude >= 41.8 && latitude <= 43.6 && longitude >= 18.4 && longitude <= 20.4) {
      return {
        country: 'Montenegro',
        countryCode: 'ME',
        continent: 'Europe',
        city: 'Podgorica'
      };
    }
    if (latitude >= 40.8 && latitude <= 42.4 && longitude >= 20.5 && longitude <= 23.0) {
      return {
        country: 'North Macedonia',
        countryCode: 'MK',
        continent: 'Europe',
        city: 'Skopje'
      };
    }
    if (latitude >= 43.6 && latitude <= 48.3 && longitude >= 20.2 && longitude <= 29.7) {
      return {
        country: 'Romania',
        countryCode: 'RO',
        continent: 'Europe',
        city: 'Bucharest'
      };
    }
    if (latitude >= 43.9 && latitude <= 43.9 && longitude >= 12.4 && longitude <= 12.5) {
      return {
        country: 'San Marino',
        countryCode: 'SM',
        continent: 'Europe',
        city: 'San Marino'
      };
    }
    if (latitude >= 42.2 && latitude <= 46.2 && longitude >= 18.8 && longitude <= 23.0) {
      return {
        country: 'Serbia',
        countryCode: 'RS',
        continent: 'Europe',
        city: 'Belgrade'
      };
    }
    if (latitude >= 47.7 && latitude <= 49.6 && longitude >= 16.8 && longitude <= 22.6) {
      return {
        country: 'Slovakia',
        countryCode: 'SK',
        continent: 'Europe',
        city: 'Bratislava'
      };
    }
    if (latitude >= 45.4 && latitude <= 46.9 && longitude >= 13.4 && longitude <= 16.6) {
      return {
        country: 'Slovenia',
        countryCode: 'SI',
        continent: 'Europe',
        city: 'Ljubljana'
      };
    }
    if (latitude >= 41.9 && latitude <= 41.9 && longitude >= 12.4 && longitude <= 12.5) {
      return {
        country: 'Vatican City',
        countryCode: 'VA',
        continent: 'Europe',
        city: 'Vatican City'
      };
    }
    
    // Major North/South American countries
    if (latitude >= 41.0 && latitude <= 84.0 && longitude >= -141.0 && longitude <= -52.0) {
      return {
        country: 'Canada',
        countryCode: 'CA',
        continent: 'North America',
        city: 'Ottawa'
      };
    }
    if (latitude >= 14.0 && latitude <= 33.0 && longitude >= -118.0 && longitude <= -86.0) {
      return {
        country: 'Mexico',
        countryCode: 'MX',
        continent: 'North America',
        city: 'Mexico City'
      };
    }
    
    // Additional North American countries
    if (latitude >= 16.9 && latitude <= 17.7 && longitude >= -62.0 && longitude <= -61.7) {
      return {
        country: 'Antigua and Barbuda',
        countryCode: 'AG',
        continent: 'North America',
        city: 'Saint John\'s'
      };
    }
    if (latitude >= 20.7 && latitude <= 27.0 && longitude >= -80.7 && longitude <= -72.4) {
      return {
        country: 'Bahamas',
        countryCode: 'BS',
        continent: 'North America',
        city: 'Nassau'
      };
    }
    if (latitude >= 13.0 && latitude <= 13.3 && longitude >= -59.7 && longitude <= -59.4) {
      return {
        country: 'Barbados',
        countryCode: 'BB',
        continent: 'North America',
        city: 'Bridgetown'
      };
    }
    if (latitude >= 15.9 && latitude <= 18.5 && longitude >= -89.2 && longitude <= -87.8) {
      return {
        country: 'Belize',
        countryCode: 'BZ',
        continent: 'North America',
        city: 'Belmopan'
      };
    }
    if (latitude >= 8.0 && latitude <= 11.2 && longitude >= -85.9 && longitude <= -82.5) {
      return {
        country: 'Costa Rica',
        countryCode: 'CR',
        continent: 'North America',
        city: 'San José'
      };
    }
    if (latitude >= 19.8 && latitude <= 23.3 && longitude >= -84.9 && longitude <= -74.1) {
      return {
        country: 'Cuba',
        countryCode: 'CU',
        continent: 'North America',
        city: 'Havana'
      };
    }
    if (latitude >= 15.2 && latitude <= 15.6 && longitude >= -61.5 && longitude <= -61.2) {
      return {
        country: 'Dominica',
        countryCode: 'DM',
        continent: 'North America',
        city: 'Roseau'
      };
    }
    if (latitude >= 17.5 && latitude <= 19.9 && longitude >= -72.0 && longitude <= -68.3) {
      return {
        country: 'Dominican Republic',
        countryCode: 'DO',
        continent: 'North America',
        city: 'Santo Domingo'
      };
    }
    if (latitude >= 13.1 && latitude <= 14.4 && longitude >= -90.1 && longitude <= -87.7) {
      return {
        country: 'El Salvador',
        countryCode: 'SV',
        continent: 'North America',
        city: 'San Salvador'
      };
    }
    if (latitude >= 11.9 && latitude <= 12.3 && longitude >= -61.8 && longitude <= -61.4) {
      return {
        country: 'Grenada',
        countryCode: 'GD',
        continent: 'North America',
        city: 'Saint George\'s'
      };
    }
    if (latitude >= 13.7 && latitude <= 17.8 && longitude >= -92.2 && longitude <= -88.2) {
      return {
        country: 'Guatemala',
        countryCode: 'GT',
        continent: 'North America',
        city: 'Guatemala City'
      };
    }
    if (latitude >= 18.0 && latitude <= 20.1 && longitude >= -74.5 && longitude <= -71.6) {
      return {
        country: 'Haiti',
        countryCode: 'HT',
        continent: 'North America',
        city: 'Port-au-Prince'
      };
    }
    if (latitude >= 12.9 && latitude <= 16.1 && longitude >= -89.4 && longitude <= -83.1) {
      return {
        country: 'Honduras',
        countryCode: 'HN',
        continent: 'North America',
        city: 'Tegucigalpa'
      };
    }
    if (latitude >= 17.7 && latitude <= 18.5 && longitude >= -78.4 && longitude <= -76.2) {
      return {
        country: 'Jamaica',
        countryCode: 'JM',
        continent: 'North America',
        city: 'Kingston'
      };
    }
    if (latitude >= 10.7 && latitude <= 15.0 && longitude >= -87.7 && longitude <= -82.7) {
      return {
        country: 'Nicaragua',
        countryCode: 'NI',
        continent: 'North America',
        city: 'Managua'
      };
    }
    if (latitude >= 7.2 && latitude <= 9.6 && longitude >= -83.1 && longitude <= -77.2) {
      return {
        country: 'Panama',
        countryCode: 'PA',
        continent: 'North America',
        city: 'Panama City'
      };
    }
    if (latitude >= 17.1 && latitude <= 17.4 && longitude >= -62.9 && longitude <= -62.5) {
      return {
        country: 'Saint Kitts and Nevis',
        countryCode: 'KN',
        continent: 'North America',
        city: 'Basseterre'
      };
    }
    if (latitude >= 13.7 && latitude <= 14.1 && longitude >= -61.1 && longitude <= -60.9) {
      return {
        country: 'Saint Lucia',
        countryCode: 'LC',
        continent: 'North America',
        city: 'Castries'
      };
    }
    if (latitude >= 13.0 && latitude <= 13.4 && longitude >= -61.5 && longitude <= -61.1) {
      return {
        country: 'Saint Vincent and the Grenadines',
        countryCode: 'VC',
        continent: 'North America',
        city: 'Kingstown'
      };
    }
    if (latitude >= 10.0 && latitude <= 11.4 && longitude >= -61.9 && longitude <= -60.5) {
      return {
        country: 'Trinidad and Tobago',
        countryCode: 'TT',
        continent: 'North America',
        city: 'Port of Spain'
      };
    }
    if (latitude >= -34.0 && latitude <= 5.0 && longitude >= -74.0 && longitude <= -34.0) {
      return {
        country: 'Brazil',
        countryCode: 'BR',
        continent: 'South America',
        city: 'Brasília'
      };
    }
    if (latitude >= -56.0 && latitude <= -21.0 && longitude >= -74.0 && longitude <= -53.0) {
      return {
        country: 'Argentina',
        countryCode: 'AR',
        continent: 'South America',
        city: 'Buenos Aires'
      };
    }
    if (latitude >= -56.0 && latitude <= -17.0 && longitude >= -76.0 && longitude <= -66.0) {
      return {
        country: 'Chile',
        countryCode: 'CL',
        continent: 'South America',
        city: 'Santiago'
      };
    }
    if (latitude >= -4.0 && latitude <= 15.0 && longitude >= -82.0 && longitude <= -66.0) {
      return {
        country: 'Colombia',
        countryCode: 'CO',
        continent: 'South America',
        city: 'Bogotá'
      };
    }
    if (latitude >= -18.0 && latitude <= -0.0 && longitude >= -84.0 && longitude <= -68.0) {
      return {
        country: 'Peru',
        countryCode: 'PE',
        continent: 'South America',
        city: 'Lima'
      };
    }
    if (latitude >= 0.0 && latitude <= 16.0 && longitude >= -74.0 && longitude <= -59.0) {
      return {
        country: 'Venezuela',
        countryCode: 'VE',
        continent: 'South America',
        city: 'Caracas'
      };
    }
    if (latitude >= -5.0 && latitude <= 2.0 && longitude >= -92.0 && longitude <= -75.0) {
      return {
        country: 'Ecuador',
        countryCode: 'EC',
        continent: 'South America',
        city: 'Quito'
      };
    }
    
    // Additional South American countries
    if (latitude >= -22.9 && latitude <= -9.7 && longitude >= -69.6 && longitude <= -57.5) {
      return {
        country: 'Bolivia',
        countryCode: 'BO',
        continent: 'South America',
        city: 'Sucre'
      };
    }
    if (latitude >= 1.2 && latitude <= 8.6 && longitude >= -61.4 && longitude <= -56.5) {
      return {
        country: 'Guyana',
        countryCode: 'GY',
        continent: 'South America',
        city: 'Georgetown'
      };
    }
    if (latitude >= -27.6 && latitude <= -19.3 && longitude >= -62.6 && longitude <= -54.3) {
      return {
        country: 'Paraguay',
        countryCode: 'PY',
        continent: 'South America',
        city: 'Asunción'
      };
    }
    if (latitude >= 1.8 && latitude <= 6.0 && longitude >= -58.1 && longitude <= -53.9) {
      return {
        country: 'Suriname',
        countryCode: 'SR',
        continent: 'South America',
        city: 'Paramaribo'
      };
    }
    if (latitude >= -35.0 && latitude <= -30.1 && longitude >= -58.4 && longitude <= -53.1) {
      return {
        country: 'Uruguay',
        countryCode: 'UY',
        continent: 'South America',
        city: 'Montevideo'
      };
    }
    
    // Additional Asian countries
    if (latitude >= 29.4 && latitude <= 38.5 && longitude >= 60.5 && longitude <= 74.9) {
      return {
        country: 'Afghanistan',
        countryCode: 'AF',
        continent: 'Asia',
        city: 'Kabul'
      };
    }
    if (latitude >= 38.8 && latitude <= 41.3 && longitude >= 43.4 && longitude <= 46.8) {
      return {
        country: 'Armenia',
        countryCode: 'AM',
        continent: 'Asia',
        city: 'Yerevan'
      };
    }
    if (latitude >= 38.4 && latitude <= 41.9 && longitude >= 44.8 && longitude <= 50.4) {
      return {
        country: 'Azerbaijan',
        countryCode: 'AZ',
        continent: 'Asia',
        city: 'Baku'
      };
    }
    if (latitude >= 25.8 && latitude <= 26.3 && longitude >= 50.4 && longitude <= 50.7) {
      return {
        country: 'Bahrain',
        countryCode: 'BH',
        continent: 'Asia',
        city: 'Manama'
      };
    }
    if (latitude >= 26.7 && latitude <= 28.3 && longitude >= 88.7 && longitude <= 92.1) {
      return {
        country: 'Bhutan',
        countryCode: 'BT',
        continent: 'Asia',
        city: 'Thimphu'
      };
    }
    if (latitude >= 4.0 && latitude <= 5.1 && longitude >= 114.0 && longitude <= 115.4) {
      return {
        country: 'Brunei',
        countryCode: 'BN',
        continent: 'Asia',
        city: 'Bandar Seri Begawan'
      };
    }
    if (latitude >= 10.5 && latitude <= 14.7 && longitude >= 102.3 && longitude <= 107.6) {
      return {
        country: 'Cambodia',
        countryCode: 'KH',
        continent: 'Asia',
        city: 'Phnom Penh'
      };
    }
    if (latitude >= 34.6 && latitude <= 35.7 && longitude >= 32.3 && longitude <= 34.6) {
      return {
        country: 'Cyprus',
        countryCode: 'CY',
        continent: 'Asia',
        city: 'Nicosia'
      };
    }
    if (latitude >= 41.1 && latitude <= 43.6 && longitude >= 39.9 && longitude <= 46.7) {
      return {
        country: 'Georgia',
        countryCode: 'GE',
        continent: 'Asia',
        city: 'Tbilisi'
      };
    }
    if (latitude >= 25.1 && latitude <= 39.8 && longitude >= 44.0 && longitude <= 63.3) {
      return {
        country: 'Iran',
        countryCode: 'IR',
        continent: 'Asia',
        city: 'Tehran'
      };
    }
    if (latitude >= 29.1 && latitude <= 37.4 && longitude >= 38.8 && longitude <= 48.6) {
      return {
        country: 'Iraq',
        countryCode: 'IQ',
        continent: 'Asia',
        city: 'Baghdad'
      };
    }
    if (latitude >= 29.5 && latitude <= 33.3 && longitude >= 34.3 && longitude <= 35.9) {
      return {
        country: 'Israel',
        countryCode: 'IL',
        continent: 'Asia',
        city: 'Jerusalem'
      };
    }
    if (latitude >= 29.2 && latitude <= 33.4 && longitude >= 34.9 && longitude <= 39.3) {
      return {
        country: 'Jordan',
        countryCode: 'JO',
        continent: 'Asia',
        city: 'Amman'
      };
    }
    if (latitude >= 40.9 && latitude <= 55.4 && longitude >= 46.5 && longitude <= 87.3) {
      return {
        country: 'Kazakhstan',
        countryCode: 'KZ',
        continent: 'Asia',
        city: 'Nur-Sultan'
      };
    }
    if (latitude >= 28.5 && latitude <= 30.1 && longitude >= 46.6 && longitude <= 48.4) {
      return {
        country: 'Kuwait',
        countryCode: 'KW',
        continent: 'Asia',
        city: 'Kuwait City'
      };
    }
    if (latitude >= 39.2 && latitude <= 43.3 && longitude >= 69.3 && longitude <= 80.3) {
      return {
        country: 'Kyrgyzstan',
        countryCode: 'KG',
        continent: 'Asia',
        city: 'Bishkek'
      };
    }
    if (latitude >= 13.9 && latitude <= 22.5 && longitude >= 100.1 && longitude <= 107.6) {
      return {
        country: 'Laos',
        countryCode: 'LA',
        continent: 'Asia',
        city: 'Vientiane'
      };
    }
    if (latitude >= 33.0 && latitude <= 34.7 && longitude >= 35.1 && longitude <= 36.6) {
      return {
        country: 'Lebanon',
        countryCode: 'LB',
        continent: 'Asia',
        city: 'Beirut'
      };
    }
    if (latitude >= -0.7 && latitude <= 7.1 && longitude >= 72.7 && longitude <= 73.7) {
      return {
        country: 'Maldives',
        countryCode: 'MV',
        continent: 'Asia',
        city: 'Malé'
      };
    }
    if (latitude >= 41.6 && latitude <= 52.1 && longitude >= 87.7 && longitude <= 119.9) {
      return {
        country: 'Mongolia',
        countryCode: 'MN',
        continent: 'Asia',
        city: 'Ulaanbaatar'
      };
    }
    if (latitude >= 9.8 && latitude <= 28.5 && longitude >= 92.2 && longitude <= 101.2) {
      return {
        country: 'Myanmar',
        countryCode: 'MM',
        continent: 'Asia',
        city: 'Naypyidaw'
      };
    }
    if (latitude >= 26.4 && latitude <= 30.4 && longitude >= 80.1 && longitude <= 88.2) {
      return {
        country: 'Nepal',
        countryCode: 'NP',
        continent: 'Asia',
        city: 'Kathmandu'
      };
    }
    if (latitude >= 37.7 && latitude <= 43.0 && longitude >= 124.3 && longitude <= 130.7) {
      return {
        country: 'North Korea',
        countryCode: 'KP',
        continent: 'Asia',
        city: 'Pyongyang'
      };
    }
    if (latitude >= 16.7 && latitude <= 26.4 && longitude >= 51.9 && longitude <= 59.8) {
      return {
        country: 'Oman',
        countryCode: 'OM',
        continent: 'Asia',
        city: 'Muscat'
      };
    }
    if (latitude >= 31.2 && latitude <= 32.6 && longitude >= 34.2 && longitude <= 35.6) {
      return {
        country: 'Palestine',
        countryCode: 'PS',
        continent: 'Asia',
        city: 'Ramallah'
      };
    }
    if (latitude >= 24.5 && latitude <= 26.2 && longitude >= 50.7 && longitude <= 51.6) {
      return {
        country: 'Qatar',
        countryCode: 'QA',
        continent: 'Asia',
        city: 'Doha'
      };
    }
    if (latitude >= 16.3 && latitude <= 32.2 && longitude >= 34.5 && longitude <= 55.7) {
      return {
        country: 'Saudi Arabia',
        countryCode: 'SA',
        continent: 'Asia',
        city: 'Riyadh'
      };
    }
    if (latitude >= 1.2 && latitude <= 1.5 && longitude >= 103.6 && longitude <= 104.0) {
      return {
        country: 'Singapore',
        countryCode: 'SG',
        continent: 'Asia',
        city: 'Singapore'
      };
    }
    if (latitude >= 5.9 && latitude <= 9.8 && longitude >= 79.7 && longitude <= 81.9) {
      return {
        country: 'Sri Lanka',
        countryCode: 'LK',
        continent: 'Asia',
        city: 'Colombo'
      };
    }
    if (latitude >= 32.3 && latitude <= 37.3 && longitude >= 35.7 && longitude <= 42.3) {
      return {
        country: 'Syria',
        countryCode: 'SY',
        continent: 'Asia',
        city: 'Damascus'
      };
    }
    if (latitude >= 21.9 && latitude <= 25.3 && longitude >= 120.1 && longitude <= 122.0) {
      return {
        country: 'Taiwan',
        countryCode: 'TW',
        continent: 'Asia',
        city: 'Taipei'
      };
    }
    if (latitude >= 36.7 && latitude <= 41.0 && longitude >= 67.4 && longitude <= 75.2) {
      return {
        country: 'Tajikistan',
        countryCode: 'TJ',
        continent: 'Asia',
        city: 'Dushanbe'
      };
    }
    if (latitude >= -9.5 && latitude <= -8.1 && longitude >= 124.0 && longitude <= 127.3) {
      return {
        country: 'Timor-Leste',
        countryCode: 'TL',
        continent: 'Asia',
        city: 'Dili'
      };
    }
    if (latitude >= 35.8 && latitude <= 42.1 && longitude >= 25.7 && longitude <= 44.8) {
      return {
        country: 'Turkey',
        countryCode: 'TR',
        continent: 'Asia',
        city: 'Ankara'
      };
    }
    if (latitude >= 35.1 && latitude <= 42.8 && longitude >= 52.5 && longitude <= 66.7) {
      return {
        country: 'Turkmenistan',
        countryCode: 'TM',
        continent: 'Asia',
        city: 'Ashgabat'
      };
    }
    if (latitude >= 37.2 && latitude <= 45.6 && longitude >= 56.0 && longitude <= 73.2) {
      return {
        country: 'Uzbekistan',
        countryCode: 'UZ',
        continent: 'Asia',
        city: 'Tashkent'
      };
    }
    if (latitude >= 12.1 && latitude <= 19.0 && longitude >= 42.1 && longitude <= 53.1) {
      return {
        country: 'Yemen',
        countryCode: 'YE',
        continent: 'Asia',
        city: 'Sana\'a'
      };
    }
    
    // NEW: West African countries based on database analysis
    if (latitude >= 6.0 && latitude <= 10.0 && longitude >= -13.0 && longitude <= -10.0) {
      return {
        country: 'Sierra Leone',
        countryCode: 'SL',
        continent: 'Africa',
        city: 'Freetown'
      };
    }
    if (latitude >= 4.0 && latitude <= 8.5 && longitude >= -11.5 && longitude <= -7.5) {
      return {
        country: 'Liberia',
        countryCode: 'LR',
        continent: 'Africa',
        city: 'Monrovia'
      };
    }
    if (latitude >= 6.0 && latitude <= 11.0 && longitude >= 0.5 && longitude <= 2.0) {
      return {
        country: 'Togo',
        countryCode: 'TG',
        continent: 'Africa',
        city: 'Lomé'
      };
    }
    if (latitude >= 12.0 && latitude <= 17.0 && longitude >= -18.0 && longitude <= -11.0) {
      return {
        country: 'Senegal',
        countryCode: 'SN',
        continent: 'Africa',
        city: 'Dakar'
      };
    }
    if (latitude >= 7.0 && latitude <= 12.0 && longitude >= -6.0 && longitude <= -2.0) {
      return {
        country: 'Ivory Coast',
        countryCode: 'CI',
        continent: 'Africa',
        city: 'Yamoussoukro'
      };
    }
    if (latitude >= 9.0 && latitude <= 15.0 && longitude >= -5.0 && longitude <= 2.0) {
      return {
        country: 'Burkina Faso',
        countryCode: 'BF',
        continent: 'Africa',
        city: 'Ouagadougou'
      };
    }
    if (latitude >= 10.0 && latitude <= 15.0 && longitude >= -4.0 && longitude <= 2.0) {
      return {
        country: 'Mali',
        countryCode: 'ML',
        continent: 'Africa',
        city: 'Bamako'
      };
    }
    if (latitude >= 11.0 && latitude <= 16.0 && longitude >= -4.0 && longitude <= 2.0) {
      return {
        country: 'Niger',
        countryCode: 'NE',
        continent: 'Africa',
        city: 'Niamey'
      };
    }
    if (latitude >= 6.0 && latitude <= 14.0 && longitude >= 2.0 && longitude <= 15.0) {
      return {
        country: 'Cameroon',
        countryCode: 'CM',
        continent: 'Africa',
        city: 'Yaoundé'
      };
    }
    if (latitude >= 1.0 && latitude <= 13.0 && longitude >= 8.0 && longitude <= 17.0) {
      return {
        country: 'Chad',
        countryCode: 'TD',
        continent: 'Africa',
        city: 'N\'Djamena'
      };
    }
    
    // ADDITIONAL: More West African countries based on coordinate analysis
    if (latitude >= 1.5 && latitude <= 3.0 && longitude >= 0.5 && longitude <= 2.5) {
      return {
        country: 'Togo',
        countryCode: 'TG',
        continent: 'Africa',
        city: 'Lome'
      };
    }
    if (latitude >= 1.5 && latitude <= 3.5 && longitude >= 1.0 && longitude <= 3.0) {
      return {
        country: 'Benin',
        countryCode: 'BJ',
        continent: 'Africa',
        city: 'Cotonou'
      };
    }
    if (latitude >= 2.0 && latitude <= 4.0 && longitude >= 1.5 && longitude <= 3.5) {
      return {
        country: 'Togo',
        countryCode: 'TG',
        continent: 'Africa',
        city: 'Lome'
      };
    }
    
    // Additional African countries
    if (latitude >= -18.0 && latitude <= -4.0 && longitude >= 11.0 && longitude <= 24.0) {
      return {
        country: 'Angola',
        countryCode: 'AO',
        continent: 'Africa',
        city: 'Luanda'
      };
    }
    if (latitude >= -27.0 && latitude <= -17.0 && longitude >= 19.0 && longitude <= 30.0) {
      return {
        country: 'Botswana',
        countryCode: 'BW',
        continent: 'Africa',
        city: 'Gaborone'
      };
    }
    if (latitude >= -4.5 && latitude <= -2.3 && longitude >= 28.9 && longitude <= 30.8) {
      return {
        country: 'Burundi',
        countryCode: 'BI',
        continent: 'Africa',
        city: 'Gitega'
      };
    }
    if (latitude >= 14.8 && latitude <= 17.2 && longitude >= -25.4 && longitude <= -22.7) {
      return {
        country: 'Cape Verde',
        countryCode: 'CV',
        continent: 'Africa',
        city: 'Praia'
      };
    }
    if (latitude >= 2.3 && latitude <= 11.0 && longitude >= 14.4 && longitude <= 27.5) {
      return {
        country: 'Central African Republic',
        countryCode: 'CF',
        continent: 'Africa',
        city: 'Bangui'
      };
    }
    if (latitude >= -12.4 && latitude <= -11.4 && longitude >= 43.2 && longitude <= 44.5) {
      return {
        country: 'Comoros',
        countryCode: 'KM',
        continent: 'Africa',
        city: 'Moroni'
      };
    }
    if (latitude >= -5.0 && latitude <= 3.7 && longitude >= 11.2 && longitude <= 18.6) {
      return {
        country: 'Congo',
        countryCode: 'CG',
        continent: 'Africa',
        city: 'Brazzaville'
      };
    }
    if (latitude >= -13.5 && latitude <= 5.4 && longitude >= 12.2 && longitude <= 31.3) {
      return {
        country: 'Democratic Republic of the Congo',
        countryCode: 'CD',
        continent: 'Africa',
        city: 'Kinshasa'
      };
    }
    if (latitude >= 10.9 && latitude <= 12.8 && longitude >= 41.8 && longitude <= 43.7) {
      return {
        country: 'Djibouti',
        countryCode: 'DJ',
        continent: 'Africa',
        city: 'Djibouti'
      };
    }
    if (latitude >= -1.5 && latitude <= 3.8 && longitude >= 5.6 && longitude <= 11.3) {
      return {
        country: 'Equatorial Guinea',
        countryCode: 'GQ',
        continent: 'Africa',
        city: 'Malabo'
      };
    }
    if (latitude >= 12.4 && latitude <= 18.0 && longitude >= 36.4 && longitude <= 43.1) {
      return {
        country: 'Eritrea',
        countryCode: 'ER',
        continent: 'Africa',
        city: 'Asmara'
      };
    }
    if (latitude >= -27.3 && latitude <= -25.7 && longitude >= 30.8 && longitude <= 32.1) {
      return {
        country: 'Eswatini',
        countryCode: 'SZ',
        continent: 'Africa',
        city: 'Mbabane'
      };
    }
    if (latitude >= -4.0 && latitude <= 2.3 && longitude >= 8.7 && longitude <= 14.5) {
      return {
        country: 'Gabon',
        countryCode: 'GA',
        continent: 'Africa',
        city: 'Libreville'
      };
    }
    if (latitude >= 13.1 && latitude <= 13.8 && longitude >= -16.8 && longitude <= -13.8) {
      return {
        country: 'Gambia',
        countryCode: 'GM',
        continent: 'Africa',
        city: 'Banjul'
      };
    }
    if (latitude >= 7.2 && latitude <= 12.7 && longitude >= -15.1 && longitude <= -7.6) {
      return {
        country: 'Guinea',
        countryCode: 'GN',
        continent: 'Africa',
        city: 'Conakry'
      };
    }
    if (latitude >= 10.9 && latitude <= 12.7 && longitude >= -16.7 && longitude <= -13.6) {
      return {
        country: 'Guinea-Bissau',
        countryCode: 'GW',
        continent: 'Africa',
        city: 'Bissau'
      };
    }
    if (latitude >= -30.7 && latitude <= -28.6 && longitude >= 27.0 && longitude <= 29.5) {
      return {
        country: 'Lesotho',
        countryCode: 'LS',
        continent: 'Africa',
        city: 'Maseru'
      };
    }
    if (latitude >= 19.5 && latitude <= 33.2 && longitude >= 9.3 && longitude <= 25.2) {
      return {
        country: 'Libya',
        countryCode: 'LY',
        continent: 'Africa',
        city: 'Tripoli'
      };
    }
    if (latitude >= -25.6 && latitude <= -11.9 && longitude >= 43.2 && longitude <= 50.5) {
      return {
        country: 'Madagascar',
        countryCode: 'MG',
        continent: 'Africa',
        city: 'Antananarivo'
      };
    }
    if (latitude >= -17.1 && latitude <= -9.4 && longitude >= 32.7 && longitude <= 35.9) {
      return {
        country: 'Malawi',
        countryCode: 'MW',
        continent: 'Africa',
        city: 'Lilongwe'
      };
    }
    if (latitude >= 14.7 && latitude <= 27.3 && longitude >= -17.1 && longitude <= -4.8) {
      return {
        country: 'Mauritania',
        countryCode: 'MR',
        continent: 'Africa',
        city: 'Nouakchott'
      };
    }
    if (latitude >= -20.5 && latitude <= -10.3 && longitude >= 56.4 && longitude <= 63.5) {
      return {
        country: 'Mauritius',
        countryCode: 'MU',
        continent: 'Africa',
        city: 'Port Louis'
      };
    }
    if (latitude >= -26.9 && latitude <= -10.5 && longitude >= 30.2 && longitude <= 40.8) {
      return {
        country: 'Mozambique',
        countryCode: 'MZ',
        continent: 'Africa',
        city: 'Maputo'
      };
    }
    if (latitude >= -29.0 && latitude <= -16.9 && longitude >= 11.7 && longitude <= 25.3) {
      return {
        country: 'Namibia',
        countryCode: 'NA',
        continent: 'Africa',
        city: 'Windhoek'
      };
    }
    if (latitude >= 0.0 && latitude <= 1.7 && longitude >= 6.4 && longitude <= 7.5) {
      return {
        country: 'São Tomé and Príncipe',
        countryCode: 'ST',
        continent: 'Africa',
        city: 'São Tomé'
      };
    }
    if (latitude >= -10.5 && latitude <= -3.7 && longitude >= 46.2 && longitude <= 56.3) {
      return {
        country: 'Seychelles',
        countryCode: 'SC',
        continent: 'Africa',
        city: 'Victoria'
      };
    }
    if (latitude >= -1.7 && latitude <= 12.0 && longitude >= 40.9 && longitude <= 51.4) {
      return {
        country: 'Somalia',
        countryCode: 'SO',
        continent: 'Africa',
        city: 'Mogadishu'
      };
    }
    if (latitude >= 3.5 && latitude <= 12.2 && longitude >= 23.9 && longitude <= 35.9) {
      return {
        country: 'South Sudan',
        countryCode: 'SS',
        continent: 'Africa',
        city: 'Juba'
      };
    }
    if (latitude >= 8.7 && latitude <= 22.2 && longitude >= 21.8 && longitude <= 38.6) {
      return {
        country: 'Sudan',
        countryCode: 'SD',
        continent: 'Africa',
        city: 'Khartoum'
      };
    }
    if (latitude >= 30.2 && latitude <= 37.5 && longitude >= 7.5 && longitude <= 11.6) {
      return {
        country: 'Tunisia',
        countryCode: 'TN',
        continent: 'Africa',
        city: 'Tunis'
      };
    }
    if (latitude >= -18.1 && latitude <= -8.2 && longitude >= 21.9 && longitude <= 33.7) {
      return {
        country: 'Zambia',
        countryCode: 'ZM',
        continent: 'Africa',
        city: 'Lusaka'
      };
    }
    if (latitude >= -22.4 && latitude <= -15.6 && longitude >= 25.2 && longitude <= 33.1) {
      return {
        country: 'Zimbabwe',
        countryCode: 'ZW',
        continent: 'Africa',
        city: 'Harare'
      };
    }
    if (latitude >= 4.0 && latitude <= 6.0 && longitude >= 1.0 && longitude <= 2.5) {
      return {
        country: 'Ghana',
        countryCode: 'GH',
        continent: 'Africa',
        city: 'Accra'
      };
    }
    if (latitude >= 5.0 && latitude <= 7.0 && longitude >= 1.0 && longitude <= 3.0) {
      return {
        country: 'Ghana',
        countryCode: 'GH',
        continent: 'Africa',
        city: 'Accra'
      };
    }
    if (latitude >= 3.0 && latitude <= 5.0 && longitude >= 7.0 && longitude <= 9.0) {
      return {
        country: 'Nigeria',
        countryCode: 'NG',
        continent: 'Africa',
        city: 'Lagos'
      };
    }
    if (latitude >= 2.5 && latitude <= 4.5 && longitude >= 5.0 && longitude <= 7.0) {
      return {
        country: 'Nigeria',
        countryCode: 'NG',
        continent: 'Africa',
        city: 'Lagos'
      };
    }
    if (latitude >= 1.5 && latitude <= 3.5 && longitude >= 5.0 && longitude <= 7.0) {
      return {
        country: 'Nigeria',
        countryCode: 'NG',
        continent: 'Africa',
        city: 'Lagos'
      };
    }
    if (latitude >= 1.5 && latitude <= 3.0 && longitude >= 0.5 && longitude <= 2.0) {
      return {
        country: 'Togo',
        countryCode: 'TG',
        continent: 'Africa',
        city: 'Lome'
      };
    }
    if (latitude >= 5.0 && latitude <= 7.0 && longitude >= 1.0 && longitude <= 2.5) {
      return {
        country: 'Ghana',
        countryCode: 'GH',
        continent: 'Africa',
        city: 'Accra'
      };
    }
    
    // Only use continent fallbacks if filterType is 'continent' or undefined
    if (filterType !== 'country') {
      if (latitude >= 35.0 && latitude <= 70.0 && longitude >= -10.0 && longitude <= 40.0) {
        return {
          country: 'Europe',
          countryCode: 'EU',
          continent: 'Europe',
          city: 'Paris'
        };
      }
      if (latitude >= 20.0 && latitude <= 50.0 && longitude >= 60.0 && longitude <= 140.0) {
        return {
          country: 'Asia',
          countryCode: 'AS',
          continent: 'Asia',
          city: 'Tokyo'
        };
      }
      if (latitude >= -35.0 && latitude <= 5.0 && longitude >= -80.0 && longitude <= -35.0) {
        return {
          country: 'South America',
          countryCode: 'SA',
          continent: 'South America',
          city: 'São Paulo'
        };
      }
      
      // Fallback: Use continent-based mapping
      if (latitude >= -35 && latitude <= 35 && longitude >= -20 && longitude <= 55) {
        return {
          country: 'Africa',
          countryCode: 'AF',
          continent: 'Africa',
          city: 'Lagos'
        };
      }
      if (latitude >= 25 && latitude <= 50 && longitude >= -125 && longitude <= -65) {
        return {
          country: 'North America',
          countryCode: 'NA',
          continent: 'North America',
          city: 'New York'
        };
      }
      if (latitude >= 35 && latitude <= 70 && longitude >= -10 && longitude <= 40) {
        return {
          country: 'Europe',
          countryCode: 'EU',
          continent: 'Europe',
          city: 'London'
        };
      }
      if (latitude >= 10 && latitude <= 55 && longitude >= 60 && longitude <= 140) {
        return {
          country: 'Asia',
          countryCode: 'AS',
          continent: 'Asia',
          city: 'Tokyo'
        };
      }
    }
    
    // Final fallback: Global
    return {
      country: 'Global',
      countryCode: 'GL',
      city: null,
      continent: 'Global'
    };
  }

  /**
   * Update location aggregates asynchronously (don't block vote creation)
   */
  private static async updateLocationAggregatesAsync(voteData: VoteData, locationData: any): Promise<void> {
    // Run in background - don't await
    setTimeout(async () => {
      try {
        const mongoClient = await this.ensureConnection();
        const db = mongoClient.db('trudat');
        const tpvLocationAggregates = db.collection('TPVLocationAggregates');

        // Update country aggregate
        await tpvLocationAggregates.updateOne(
          {
            aggregationType: 'country',
            aggregateKey: locationData.country
          },
          {
            $inc: {
              'aggregates.totalVotes': 1
            },
            $set: {
              aggregateName: locationData.country,
              'breakdownBy.country': locationData.country,
              lastCalculated: new Date(),
              updatedAt: new Date()
            }
          },
          { upsert: true }
        );

        // Update global aggregate
        await tpvLocationAggregates.updateOne(
          {
            aggregationType: 'global',
            aggregateKey: 'global'
          },
          {
            $inc: {
              'aggregates.totalVotes': 1
            },
            $set: {
              lastCalculated: new Date(),
              updatedAt: new Date()
            }
          },
          { upsert: true }
        );

        console.log(`📊 TPVRealtimeIndexer: Updated location aggregates for ${locationData.country}`);
      } catch (error) {
        console.error('❌ TPVRealtimeIndexer: Error updating location aggregates:', error);
      }
    }, 100); // Small delay to not block vote creation
  }

  /**
   * Update demographic aggregates asynchronously
   */
  private static async updateDemographicAggregatesAsync(voteData: VoteData, demographics: any, locationData: any): Promise<void> {
    // Run in background - don't await
    setTimeout(async () => {
      try {
        const mongoClient = await this.ensureConnection();
        const db = mongoClient.db('trudat');
        const tpvDemoAggregates = db.collection('TPVDemographicAggregates');

        // Update gender aggregate
        if (demographics.gender && demographics.gender !== 'unknown') {
          await tpvDemoAggregates.updateOne(
            {
              aggregationType: 'gender',
              aggregateKey: demographics.gender
            },
            {
              $inc: {
                'aggregates.totalVotes': 1
              },
              $set: {
                aggregateName: demographics.gender.charAt(0).toUpperCase() + demographics.gender.slice(1),
                'breakdownBy.gender': demographics.gender,
                lastCalculated: new Date(),
                updatedAt: new Date()
              }
            },
            { upsert: true }
          );
        }

        // Update age group aggregate
        if (demographics.ageGroup && demographics.ageGroup !== 'unknown') {
          await tpvDemoAggregates.updateOne(
            {
              aggregationType: 'age_group',
              aggregateKey: demographics.ageGroup
            },
            {
              $inc: {
                'aggregates.totalVotes': 1
              },
              $set: {
                aggregateName: this.formatAgeGroupName(demographics.ageGroup),
                'breakdownBy.ageGroup': demographics.ageGroup,
                lastCalculated: new Date(),
                updatedAt: new Date()
              }
            },
            { upsert: true }
          );
        }

        console.log(`👥 TPVRealtimeIndexer: Updated demographic aggregates for ${demographics.gender}/${demographics.ageGroup}`);
      } catch (error) {
        console.error('❌ TPVRealtimeIndexer: Error updating demographic aggregates:', error);
      }
    }, 100);
  }

  /**
   * Format age group name for display
   */
  private static formatAgeGroupName(ageGroup: string): string {
    const nameMapping: { [key: string]: string } = {
      'under_18': 'Under 18',
      '18_24': '18-24',
      '25_34': '25-34',
      '35_44': '35-44',
      '45_54': '45-54',
      '55_64': '55-64',
      '65_plus': '65+'
    };
    return nameMapping[ageGroup] || ageGroup;
  }

  /**
   * Cleanup connections when server shuts down
   */
  static async cleanup(): Promise<void> {
    if (this.mongoClient && this.isConnected) {
      await this.mongoClient.close();
      this.isConnected = false;
      console.log('📋 TPVRealtimeIndexer: Disconnected from MongoDB Atlas');
    }
  }
}

/**
 * Convenience function to be called from vote creation endpoints
 */
export async function indexVoteRealtime(voteData: VoteData): Promise<void> {
  await TPVRealtimeIndexer.indexNewVote(voteData);
}

// Export the service class as default
export default TPVRealtimeIndexer; 
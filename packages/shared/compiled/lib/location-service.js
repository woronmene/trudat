"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = __importDefault(require("./prisma"));
class LocationService {
    /**
     * Get location information from coordinates using the Location table
     */
    static async getLocationFromCoordinates(latitude, longitude) {
        try {
            // Find the most specific location that contains these coordinates
            const location = await prisma_1.default.location.findFirst({
                where: {
                    isActive: true
                    // coordinates: { not: null } // Removed as Prisma JSON query not needed
                },
                orderBy: [
                    { type: 'asc' }, // Prefer more specific types (city > state > country)
                    { population: 'desc' } // Prefer larger populations for better accuracy
                ]
            });
            if (!location) {
                return null;
            }
            // Parse coordinates from the location
            const coords = location.coordinates;
            if (!coords || !coords.lat || !coords.lng) {
                return null;
            }
            // Check if coordinates fall within this location's bounds
            const latInBounds = latitude >= coords.lat.min && latitude <= coords.lat.max;
            const lngInBounds = longitude >= coords.lng.min && longitude <= coords.lng.max;
            if (!latInBounds || !lngInBounds) {
                return null;
            }
            return {
                country: this.capitalizeLocationName(location.name), // Use name as country
                countryCode: location.code,
                city: location.type === 'city' ? this.capitalizeLocationName(location.name) : undefined,
                state: location.type === 'state' ? this.capitalizeLocationName(location.name) : undefined,
                region: location.type === 'region' ? this.capitalizeLocationName(location.name) : undefined,
                timezone: this.getTimezoneFromCoordinates(latitude, longitude)
            };
        }
        catch (error) {
            console.error('Error getting location from coordinates:', error);
            return null;
        }
    }
    /**
     * Create or update VoteLocation record for a vote
     */
    static async createVoteLocation(voteData) {
        try {
            // Get location info from coordinates
            const locationInfo = await this.getLocationFromCoordinates(voteData.latitude, voteData.longitude);
            // Create VoteLocation record
            await prisma_1.default.voteLocation.upsert({
                where: {
                    voteId: voteData.voteId
                },
                update: {
                    country: locationInfo?.country,
                    countryCode: locationInfo?.countryCode,
                    city: locationInfo?.city,
                    state: locationInfo?.state,
                    region: locationInfo?.region,
                    timezone: locationInfo?.timezone,
                    latitude: voteData.latitude,
                    longitude: voteData.longitude
                },
                create: {
                    voteId: voteData.voteId,
                    country: locationInfo?.country,
                    countryCode: locationInfo?.countryCode,
                    city: locationInfo?.city,
                    state: locationInfo?.state,
                    region: locationInfo?.region,
                    timezone: locationInfo?.timezone,
                    latitude: voteData.latitude,
                    longitude: voteData.longitude
                }
            });
            console.log('✅ LocationService: Created VoteLocation for vote:', voteData.voteId);
        }
        catch (error) {
            console.error('❌ LocationService: Error creating VoteLocation:', error);
        }
    }
    /**
     * Capitalize location names properly
     */
    static capitalizeLocationName(name) {
        if (!name)
            return name;
        // Handle special cases
        const specialCases = {
            'united states': 'United States',
            'united kingdom': 'United Kingdom',
            'south africa': 'South Africa',
            'new zealand': 'New Zealand',
            'south korea': 'South Korea',
            'north korea': 'North Korea',
            'costa rica': 'Costa Rica',
            'el salvador': 'El Salvador',
            'dominican republic': 'Dominican Republic',
            'puerto rico': 'Puerto Rico',
            'trinidad and tobago': 'Trinidad and Tobago',
            'saint lucia': 'Saint Lucia',
            'saint vincent and the grenadines': 'Saint Vincent and the Grenadines',
            'antigua and barbuda': 'Antigua and Barbuda',
            'saint kitts and nevis': 'Saint Kitts and Nevis',
            'papua new guinea': 'Papua New Guinea',
            'solomon islands': 'Solomon Islands',
            'new caledonia': 'New Caledonia',
            'french polynesia': 'French Polynesia',
            'marshall islands': 'Marshall Islands',
            'central african republic': 'Central African Republic',
            'democratic republic of congo': 'Democratic Republic of Congo',
            'equatorial guinea': 'Equatorial Guinea',
            'sao tome and principe': 'Sao Tome and Principe',
            'ivory coast': 'Ivory Coast',
            'burkina faso': 'Burkina Faso',
            'united arab emirates': 'United Arab Emirates',
            'sri lanka': 'Sri Lanka',
            'east timor': 'East Timor',
            'brunei darussalam': 'Brunei Darussalam',
            'philippines': 'Philippines'
        };
        const lowerName = name.toLowerCase();
        if (specialCases[lowerName]) {
            return specialCases[lowerName];
        }
        return name.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }
    /**
     * Get timezone from coordinates (simplified implementation)
     */
    static getTimezoneFromCoordinates(latitude, longitude) {
        const timezoneOffset = Math.round(longitude / 15);
        const sign = timezoneOffset >= 0 ? '+' : '';
        return `UTC${sign}${timezoneOffset}`;
    }
    /**
     * Get location string for analytics (country, city, etc.)
     */
    static async getLocationString(voteId) {
        try {
            const voteLocation = await prisma_1.default.voteLocation.findUnique({
                where: { voteId },
                select: {
                    country: true,
                    city: true,
                    state: true
                }
            });
            if (!voteLocation) {
                return null;
            }
            if (voteLocation.city) {
                return `${voteLocation.city}, ${voteLocation.country}`;
            }
            if (voteLocation.state) {
                return `${voteLocation.state}, ${voteLocation.country}`;
            }
            return voteLocation.country || null;
        }
        catch (error) {
            console.error('Error getting location string:', error);
            return null;
        }
    }
    /**
     * Batch create VoteLocation records for multiple votes
     */
    static async batchCreateVoteLocations(votes) {
        console.log('🔄 LocationService: Batch creating VoteLocation records for', votes.length, 'votes');
        const batchSize = 10;
        for (let i = 0; i < votes.length; i += batchSize) {
            const batch = votes.slice(i, i + batchSize);
            await Promise.all(batch.map(vote => this.createVoteLocation(vote)));
            if (i + batchSize < votes.length) {
                await new Promise(resolve => setTimeout(resolve, 100));
            }
        }
        console.log('✅ LocationService: Batch VoteLocation creation complete');
    }
}
exports.default = LocationService;

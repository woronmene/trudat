/**
 * TruDat DynamoDB TypeScript Types
 * 
 * These types are designed for AWS DynamoDB production deployment
 * and maintain compatibility with the existing MongoDB schema
 */

// Enums (same as MongoDB for compatibility)
export enum UserLevel {
  BRONZE = 'bronze',
  SILVER = 'silver',
  GOLD = 'gold',
  PLATINUM = 'platinum'
}

export enum PollVisibility {
  PUBLIC = 'public',
  PRIVATE = 'private',
  UNLISTED = 'unlisted'
}

export enum AdminRole {
  OWNER_ADMIN = 'OwnerAdmin',
  SUPER_ADMIN = 'SuperAdmin',
  CONTENT_ADMIN = 'ContentAdmin',
  LEGAL_ADMIN = 'LegalAdmin',
  FINANCE_ADMIN = 'FinanceAdmin',
  SYSTEM_ADMIN = 'SystemAdmin',
  ANALYTICS_ADMIN = 'AnalyticsAdmin',
  SUBSCRIPTION_ADMIN = 'SubscriptionAdmin'
}

export enum ListingType {
  BIDDING = 'bidding',
  DIRECT_PURCHASE = 'direct_purchase'
}

export enum ListingStatus {
  ACTIVE = 'active',
  SOLD = 'sold',
  EXPIRED = 'expired',
  CANCELLED = 'cancelled',
  DELISTED = 'delisted'
}

export enum BidStatus {
  ACTIVE = 'active',
  WON = 'won',
  LOST = 'lost',
  CANCELLED = 'cancelled'
}

export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  DISPUTED = 'disputed',
  REFUNDED = 'refunded'
}

export enum AdType {
  PLATFORM = 'platform',
  PAID = 'paid'
}

export enum AdStatus {
  DRAFT = 'draft',
  PENDING = 'pending',
  ACTIVE = 'active',
  PAUSED = 'paused',
  EXPIRED = 'expired',
  REJECTED = 'rejected'
}

export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled'
}

export enum TestimonialStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

// Custom Types
export interface AdminActionDetails {
  createdAdminEmail: string;
  createdAdminName: string;
  createdAdminRole: string;
}

export interface CategoryCategories {
  id: string;
  createdAt: string;
  description: string;
  name: string;
  updatedAt: string;
}

export interface QualityScoreMetrics {
  comments: number;
  votes: number;
}

export interface TestimonialAiAnalysis {
  sentiment: string;
  suggestions: string[];
  topics: string[];
}

// Core DynamoDB Models
export interface DynamoDBUser {
  id: string;
  createdAt: string; // ISO string
  email: string;
  hashedPassword: string;
  image?: string;
  isActive: boolean;
  isVerified: boolean;
  lastLoginAt?: string; // ISO string
  updatedAt: string; // ISO string
  username: string;
  userLevel: UserLevel;
  threeXThreeStarPlay: boolean;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  emailVerified?: string; // ISO string
  phoneVerified?: string; // ISO string
  canVote: boolean;
  ethnicity?: string;
  gender?: string;
  preferredLanguage?: string;
  dateOfBirth?: string; // ISO string
  age?: number;
  preferredTheme?: string;
  preferredCategories: string[];
}

export interface DynamoDBPoll {
  id: string;
  allowComments: boolean;
  allowMultipleVotes: boolean;
  createdAt: string; // ISO string
  description: string;
  endDate?: string; // ISO string
  isAnonymous: boolean;
  qualityScore?: number;
  secureHash: string;
  status: string;
  title: string;
  updatedAt: string; // ISO string
  visibility: PollVisibility;
  userId: string;
  imageUrl?: string;
  youtubeUrl?: string;
  commentCount: number;
  voteCount: number;
  uniqueVoterCount: number;
  locationFilterType?: string;
  locationFilterLocations: string[];
  markers?: any; // JSON
  defaultFilter?: string;
  availableFilters: string[];
}

export interface DynamoDBVote {
  id: string;
  userId: string;
  pollNumber: string; // References Poll.secureHash
  optionId: string;
  latitude: number;
  longitude: number;
  countryCode3?: string;
  metadata?: any; // JSON
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBOption {
  id: string;
  text: string;
  color: string;
  pollNumber: string; // References Poll.secureHash
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBComment {
  id: string;
  content: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  status: string;
  metadata?: any; // JSON
  userId: string;
  pollNumber: string;
  parentId?: string;
}

export interface DynamoDBAdminUser {
  id: string;
  email: string;
  hashedPassword: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  country?: string;
  displayName?: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: string; // ISO string
  loginAttempts: number;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBCategory {
  id: string;
  name: string;
  description?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBPollCategory {
  id: string;
  pollId: string;
  categoryId: string;
}

export interface DynamoDBBookmark {
  id: string;
  pollNumber?: string;
  userId: string;
  forumId?: string;
  createdAt?: string; // ISO string
}

export interface DynamoDBNotification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  data?: any; // JSON
  actionUrl?: string;
  isRead: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBUserActivity {
  id: string;
  userId: string;
  pollId?: string;
  action: string;
  latitude?: number;
  longitude?: number;
  country?: string;
  city?: string;
  region?: string;
  ipAddress?: string;
  userAgent?: string;
  platform?: string;
  deviceId?: string;
  metadata?: any; // JSON
  timestamp: string; // ISO string
}

export interface DynamoDBSystemSettings {
  id: string;
  key: string;
  value: string;
  description?: string;
  category?: string;
  isAdminOnly: boolean;
  isPublic: boolean;
  createdAt?: string; // ISO string
  updatedAt?: string; // ISO string
  createdBy?: string;
  updatedBy?: string;
}

export interface DynamoDBFeatureFlag {
  id: string;
  name: string;
  description?: string;
  isEnabled: boolean;
  rolloutPercentage?: number;
  targetUsers: string[];
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  createdBy?: string;
  updatedBy?: string;
}

// Marketplace Models
export interface DynamoDBPollListing {
  id: string;
  pollId: string; // References Poll.secureHash
  sellerId: string;
  listingType: ListingType;
  minimumOffer?: number;
  buyNowPrice?: number;
  fixedPrice?: number;
  startDate: string; // ISO string
  endDate: string; // ISO string
  biddingEndDate?: string; // ISO string
  delistDate: string; // ISO string
  status: ListingStatus;
  description?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  pollSnapshot?: any; // JSON
}

export interface DynamoDBPollBid {
  id: string;
  listingId: string;
  bidderId: string;
  bidAmount: number;
  status: BidStatus;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBMarketplaceTransaction {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  transactionAmount: number;
  platformFee: number;
  sellerPayout: number;
  status: TransactionStatus;
  paymentMethod?: string;
  paymentReference?: string;
  transactionDate: string; // ISO string
  payoutDate?: string; // ISO string
  disputeResolvedAt?: string; // ISO string
  disputeReason?: string;
  disputeResolution?: string;
  adminOverride: boolean;
  adminOverrideBy?: string;
  adminOverrideAt?: string; // ISO string
  customPlatformFee?: number;
  customSellerPayout?: number;
}

// Banner Advertisement System
export interface DynamoDBBannerAd {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  s3Key?: string;
  linkUrl?: string;
  adType: AdType;
  status: AdStatus;
  priority: number;
  startDate: string; // ISO string
  endDate?: string; // ISO string
  impressions: number;
  clicks: number;
  ctr: number;
  geoRegions: string[];
  userLevels: string[];
  isGlobal: boolean;
  userId?: string;
  paymentStatus: PaymentStatus;
  amount?: number;
  currency: string;
  createdBy?: string;
  approvedAt?: string; // ISO string
  rejectionReason?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBTestimonial {
  id: string;
  username: string;
  text: string;
  originalText?: string;
  language?: string;
  status: TestimonialStatus;
  userId?: string;
  aiAnalysis?: TestimonialAiAnalysis;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBVoteLocation {
  id: string;
  voteId: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
  city?: string;
  state?: string;
  region?: string;
  accuracy?: number;
  source?: string;
  timezone?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface DynamoDBPollReaction {
  id: string;
  pollId: string;
  userId: string;
  reaction: string; // 'LIKE' or 'DISLIKE'
  createdAt: string; // ISO string
}

export interface DynamoDBLocation {
  id: string;
  name: string;
  code: string;
  type: string;
  coordinates: any; // JSON
  population?: number;
  isActive: boolean;
  continent?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

// DynamoDB Query Types
export interface DynamoDBQueryOptions {
  limit?: number;
  exclusiveStartKey?: any;
  scanIndexForward?: boolean;
  filterExpression?: string;
  expressionAttributeNames?: Record<string, string>;
  expressionAttributeValues?: Record<string, any>;
}

export interface DynamoDBScanOptions {
  limit?: number;
  exclusiveStartKey?: any;
  filterExpression?: string;
  expressionAttributeNames?: Record<string, string>;
  expressionAttributeValues?: Record<string, any>;
}

// DynamoDB Response Types
export interface DynamoDBQueryResponse<T> {
  items: T[];
  count: number;
  scannedCount: number;
  lastEvaluatedKey?: any;
}

export interface DynamoDBScanResponse<T> {
  items: T[];
  count: number;
  scannedCount: number;
  lastEvaluatedKey?: any;
}

// DynamoDB Index Types
export interface DynamoDBIndex {
  indexName: string;
  keySchema: Array<{
    attributeName: string;
    keyType: 'HASH' | 'RANGE';
  }>;
  projection: {
    projectionType: 'ALL' | 'KEYS_ONLY' | 'INCLUDE';
    nonKeyAttributes?: string[];
  };
}

// Utility Types for DynamoDB Operations
export type DynamoDBModel = 
  | DynamoDBUser
  | DynamoDBPoll
  | DynamoDBVote
  | DynamoDBOption
  | DynamoDBComment
  | DynamoDBAdminUser
  | DynamoDBCategory
  | DynamoDBPollCategory
  | DynamoDBBookmark
  | DynamoDBNotification
  | DynamoDBUserActivity
  | DynamoDBSystemSettings
  | DynamoDBFeatureFlag
  | DynamoDBPollListing
  | DynamoDBPollBid
  | DynamoDBMarketplaceTransaction
  | DynamoDBBannerAd
  | DynamoDBTestimonial
  | DynamoDBVoteLocation
  | DynamoDBPollReaction
  | DynamoDBLocation;

export type DynamoDBTableName = 
  | 'Users'
  | 'Polls'
  | 'Votes'
  | 'Options'
  | 'Comments'
  | 'AdminUsers'
  | 'Categories'
  | 'PollCategories'
  | 'Bookmarks'
  | 'Notifications'
  | 'UserActivities'
  | 'SystemSettings'
  | 'FeatureFlags'
  | 'PollListings'
  | 'PollBids'
  | 'MarketplaceTransactions'
  | 'BannerAds'
  | 'Testimonials'
  | 'VoteLocations'
  | 'PollReactions'
  | 'Locations';

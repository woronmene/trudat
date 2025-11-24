import { UserLevel } from '@prisma/client';
import { ThemeType } from '@trudat/shared';

export { UserLevel };

export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
  userLevel: UserLevel;
  emailVerified: boolean;
  phoneVerified: boolean;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
  canVote: boolean;
  // Additional properties for mobile app
  isVerified: boolean;
  dateOfBirth?: Date;
  gender?: string;
  ethnicity?: string;
  language?: string;
  preferredLanguage?: string;
  theme?: ThemeType;
  token?: string;
  // Additional properties used in components
  requiresVerification?: boolean;
}

export interface PollUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  userLevel: UserLevel;
}
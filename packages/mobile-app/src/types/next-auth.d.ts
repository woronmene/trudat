import { UserLevel } from '@prisma/client';
import 'next-auth';
import { JWT } from 'next-auth/jwt';
import { DefaultSession, DefaultUser } from 'next-auth';
import { AdminRole } from '@/lib/auth';
import { userLevel } from "@prisma/client";
import { ThemeType } from '@trudat/shared';

declare module 'next-auth' {
  interface User extends DefaultUser {
    id: string;
    email: string;
    name: string;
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
    role?: AdminRole;
    twoFactorEnabled?: boolean;
    theme?: ThemeType;
    preferredLanguage?: string;
  }

  interface Session {
    user: User & {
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
      theme?: ThemeType;
      preferredLanguage?: string;
    };
    user: User;
    update: () => Promise<Session>;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    email: string;
    name: string;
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
    theme?: ThemeType;
    preferredLanguage?: string;
  }
} 
import { DefaultSession, DefaultUser } from "next-auth";
import { UserLevel } from "@prisma/client";
import { ThemeType } from "./theme";

declare module "next-auth" {
  interface User extends DefaultUser {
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

  interface Session {
    user: User;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    email: string;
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
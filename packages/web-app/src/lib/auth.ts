import { NextAuthOptions } from 'next-auth';
import { PrismaAdapter } from '@auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import FacebookProvider from 'next-auth/providers/facebook';
import InstagramProvider from './providers/instagram-provider';
import TikTokProvider from './providers/tiktok-provider';
import CredentialsProvider from 'next-auth/providers/credentials';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { SessionManager } from './session-manager';
import { UserLevel } from '@prisma/client';
import { getServerSession } from 'next-auth';

export type AdminRole = {
  name: string;
  permissions: string[];
};

export async function isFinancialAdmin(req: any, res: any) {
  const session = await getServerSession(authOptions);
  return session?.user?.role?.name === 'FinancialAdmin' || 
         session?.user?.role?.name === 'OwnerAdmin' || 
         session?.user?.role?.name === 'SuperAdmin';
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
  },
  // Scope cookie names to the web app to avoid collisions with other apps on the same host
  cookies: {
    sessionToken: {
      name: 'web-next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    callbackUrl: {
      name: 'web-next-auth.callback-url',
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    csrfToken: {
      name: 'web-next-auth.csrf-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    state: {
      name: 'web-next-auth.state',
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    pkceCodeVerifier: {
      name: 'web-next-auth.pkce.code_verifier',
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
    nonce: {
      name: 'web-next-auth.nonce',
      options: {
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-for-development',
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
    FacebookProvider({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),
    InstagramProvider({
      clientId: process.env.INSTAGRAM_CLIENT_ID!,
      clientSecret: process.env.INSTAGRAM_CLIENT_SECRET!,
    }),
    TikTokProvider({
      clientId: process.env.TIKTOK_CLIENT_ID!,
      clientSecret: process.env.TIKTOK_CLIENT_SECRET!,
    }),
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        try {
          const user = await prisma.user.findUnique({
            where: { email: credentials.email }
          });

          if (!user) {
            return null;
          }

          // Check if user has a password (for credential-based login)
          if (!user.hashedPassword) {
            return null;
          }

          const isValidPassword = await bcrypt.compare(credentials.password, user.hashedPassword);

          if (!isValidPassword) {
            return null;
          }

          if (!user.emailVerified) {
            return null;
          }

          // Check if user can create a new web session
          const canCreateSession = await SessionManager.canCreateSession(user.id, 'web');
          if (!canCreateSession) {
            throw new Error('WEB_SESSION_EXISTS');
          }

          return {
            id: user.id,
            email: user.email,
            name: user.name || user.username,
            username: user.username,
            firstName: user.firstName,
            lastName: user.lastName,
            phoneNumber: user.phoneNumber,
            userLevel: user.userLevel,
            emailVerified: user.emailVerified,
            phoneVerified: user.phoneVerified,
            canVote: !!(user.emailVerified && user.phoneVerified)
          };
        } catch (error) {
          console.error('Auth error:', error);
          if (error instanceof Error && error.message === 'WEB_SESSION_EXISTS') {
            throw error;
          }
          return null;
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      if (account?.provider === 'google') {
        // Handle Google OAuth sign in
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email! }
        });

        if (existingUser) {
          // Check if user can create a new web session
          const canCreateSession = await SessionManager.canCreateSession(existingUser.id, 'web');
          if (!canCreateSession) {
            return false; // Prevent sign in if session exists
          }
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name || user.username;
        token.username = user.username;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.phoneNumber = user.phoneNumber;
        token.userLevel = user.userLevel;
        token.emailVerified = user.emailVerified;
        token.phoneVerified = user.phoneVerified;
        token.canVote = !!(user.emailVerified && user.phoneVerified);
      }

      if (trigger === 'update' && session) {
        token.userLevel = session.userLevel;
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.email = token.email;
        session.user.name = token.name;
        session.user.username = token.username;
        session.user.firstName = token.firstName;
        session.user.lastName = token.lastName;
        session.user.phoneNumber = token.phoneNumber;
        session.user.userLevel = token.userLevel as UserLevel;
        session.user.emailVerified = token.emailVerified;
        session.user.phoneVerified = token.phoneVerified;
        session.user.canVote = token.canVote;
      }

      return session;
    }
  }
};

export const signOut = async () => {
  try {
    // Sign out with redirect to home page
    const { signOut: nextAuthSignOut } = await import('next-auth/react');
    await nextAuthSignOut({ 
      redirect: true, 
      callbackUrl: '/'
    });
  } catch (error) {
    console.error('Error during sign out:', error);
    // Force redirect to home page even if there's an error
    if (typeof window !== 'undefined') {
      window.location.href = '/';
    }
  }
};  
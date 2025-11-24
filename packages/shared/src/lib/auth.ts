import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Invalid credentials');
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user || !user.hashedPassword) {
          throw new Error('Invalid credentials');
        }

        const isCorrectPassword = await bcrypt.compare(
          credentials.password,
          user.hashedPassword
        );

        if (!isCorrectPassword) {
          throw new Error('Invalid credentials');
        }

        return {
          id: user.id,
          email: user.email,
          name: user.username,
          username: user.username,
          firstName: user.firstName ?? '',
          lastName: user.lastName ?? '',
          phoneNumber: user.phoneNumber ?? '',
          userLevel: user.userLevel,
          emailVerified: !!user.emailVerified,
          phoneVerified: !!user.phoneVerified,
          emailVerifiedAt: user.emailVerified,
          phoneVerifiedAt: user.phoneVerified, // Now correctly using DateTime from database
          canVote: !!(user.emailVerified && user.phoneVerified)
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? '';
        token.email = user.email ?? '';
        token.username = user.username ?? '';
        token.firstName = user.firstName ?? '';
        token.lastName = user.lastName ?? '';
        token.phoneNumber = user.phoneNumber ?? null;
        token.userLevel = user.userLevel ?? 'bronze';
        token.emailVerified = !!user.emailVerified;
        token.phoneVerified = !!user.phoneVerified;
        token.emailVerifiedAt = user.emailVerifiedAt ?? null;
        token.phoneVerifiedAt = user.phoneVerifiedAt ?? null; // Now correctly handling DateTime
        token.canVote = user.canVote ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session.user as any).id = token.id;
        (session.user as any).email = token.email;
        (session.user as any).username = token.username;
        (session.user as any).firstName = token.firstName;
        (session.user as any).lastName = token.lastName;
        (session.user as any).phoneNumber = token.phoneNumber;
        (session.user as any).userLevel = token.userLevel;
        (session.user as any).emailVerified = token.emailVerified;
        (session.user as any).phoneVerified = token.phoneVerified;
        (session.user as any).emailVerifiedAt = token.emailVerifiedAt;
        (session.user as any).phoneVerifiedAt = token.phoneVerifiedAt;
        (session.user as any).canVote = token.canVote;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
    error: '/auth/error',
  },
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET || 'fallback-secret-for-development',
}; 
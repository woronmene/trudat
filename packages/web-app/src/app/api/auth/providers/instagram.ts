import type { OAuthConfig, OAuthUserConfig } from "next-auth/providers";

interface InstagramProfile {
  id: string;
  username: string;
  account_type: string;
  media_count: number;
  profile_picture_url: string;
}

export default function InstagramProvider<P extends InstagramProfile>(
  options: OAuthUserConfig<P>
): OAuthConfig<P> {
  return {
    id: "instagram",
    name: "Instagram",
    type: "oauth",
    authorization: {
      url: "https://api.instagram.com/oauth/authorize",
      params: {
        scope: "user_profile,user_media",
        response_type: "code",
      },
    },
    token: {
      url: "https://api.instagram.com/oauth/access_token",
    },
    userinfo: {
      url: "https://graph.instagram.com/me",
      params: {
        fields: "id,username,account_type,media_count,profile_picture_url",
      },
    },
    profile(profile: InstagramProfile) {
      return {
        id: profile.id,
        name: profile.username,
        email: `${profile.username}@instagram.user`,
        image: profile.profile_picture_url,
        username: profile.username,
        userLevel: 'bronze' as const,
        emailVerified: false,
        phoneVerified: false,
        canVote: false,
        firstName: profile.username,
        lastName: 'User',
        phoneNumber: null,
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
      };
    },
    ...options,
  };
} 
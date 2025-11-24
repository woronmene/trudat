import type { OAuthConfig, OAuthUserConfig } from "next-auth/providers";

interface FacebookProfile {
  id: string;
  name: string;
  email: string;
  picture: {
    data: {
      url: string;
      width: number;
      height: number;
    };
  };
  verified: boolean;
}

export default function FacebookProvider<P extends FacebookProfile>(
  options: OAuthUserConfig<P>
): OAuthConfig<P> {
  return {
    id: "facebook",
    name: "Facebook",
    type: "oauth",
    authorization: {
      url: "https://www.facebook.com/v18.0/dialog/oauth",
      params: {
        scope: "email,public_profile",
        response_type: "code",
      },
    },
    token: {
      url: "https://graph.facebook.com/v18.0/oauth/access_token",
    },
    userinfo: {
      url: "https://graph.facebook.com/me",
      params: {
        fields: "id,name,email,picture,verified",
      },
    },
    profile(profile: FacebookProfile) {
      return {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        image: profile.picture?.data?.url,
        username: profile.name.toLowerCase().replace(/\s+/g, '_'),
        userLevel: 'bronze' as const,
        emailVerified: profile.verified,
        phoneVerified: false,
        canVote: false,
        firstName: profile.name.split(' ')[0] || 'Unknown',
        lastName: profile.name.split(' ').slice(1).join(' ') || 'User',
        phoneNumber: null,
        emailVerifiedAt: profile.verified ? new Date() : null,
        phoneVerifiedAt: null,
      };
    },
    ...options,
  };
} 
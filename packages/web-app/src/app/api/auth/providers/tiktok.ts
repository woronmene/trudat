import type { OAuthConfig, OAuthUserConfig } from "next-auth/providers";

interface TikTokProfile {
  open_id: string;
  union_id: string;
  avatar_url: string;
  avatar_url_100: string;
  avatar_url_200: string;
  display_name: string;
  bio_description: string;
  profile_deep_link: string;
  is_verified: boolean;
  follower_count: number;
  following_count: number;
  likes_count: number;
}

interface TokenRequest {
  client: {
    client_id: string;
    client_secret: string;
  };
  params: {
    code: string;
  };
  checks: {
    code_verifier: string;
  };
  provider: {
    token: {
      url: string;
    };
  };
}

interface UserInfoRequest {
  tokens: {
    access_token: string;
  };
  client: {
    client_id: string;
    client_secret: string;
  };
}

export default function TikTokProvider<P extends TikTokProfile>(
  options: OAuthUserConfig<P>
): OAuthConfig<P> {
  return {
    id: "tiktok",
    name: "TikTok",
    type: "oauth",
    authorization: {
      url: "https://www.tiktok.com/auth/authorize/",
      params: {
        scope: "user.info.basic,video.list",
        response_type: "code",
      },
    },
    token: {
      url: "https://open-api.tiktok.com/oauth/access_token/",
      async request({ client, params, checks, provider }) {
        const response = await fetch("https://open-api.tiktok.com/oauth/access_token/", {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            client_key: String(client.client_id),
            client_secret: String(client.client_secret),
            code: String(params.code),
            grant_type: "authorization_code",
          }),
        });

        const tokens = await response.json();
        return { tokens };
      },
    },
    userinfo: {
      url: "https://open-api.tiktok.com/user/info/",
      async request({ tokens, client }) {
        const response = await fetch("https://open-api.tiktok.com/user/info/", {
          headers: {
            Authorization: `Bearer ${tokens.access_token}`,
          },
        });

        const profile = await response.json();
        return profile;
      },
    },
    profile(profile: TikTokProfile) {
      return {
        id: profile.open_id,
        name: profile.display_name,
        email: `${profile.open_id}@tiktok.user`,
        image: profile.avatar_url,
        username: profile.display_name.toLowerCase().replace(/\s+/g, '_'),
        userLevel: 'bronze' as const,
        emailVerified: false,
        phoneVerified: false,
        canVote: false,
        firstName: profile.display_name.split(' ')[0] || 'Unknown',
        lastName: profile.display_name.split(' ').slice(1).join(' ') || 'User',
        phoneNumber: null,
        emailVerifiedAt: null,
        phoneVerifiedAt: null,
      };
    },
    ...options,
  };
} 
import { Provider } from 'next-auth/providers';

export default function TikTokProvider(options: {
  clientId: string;
  clientSecret: string;
}): Provider {
  return {
    id: 'tiktok',
    name: 'TikTok',
    type: 'oauth',
    authorization: {
      url: 'https://www.tiktok.com/v2/auth/authorize',
      params: {
        scope: 'user.info.basic',
        response_type: 'code',
        client_key: options.clientId,
      },
    },
    token: {
      url: 'https://open.tiktokapis.com/v2/oauth/token/',
      async request({ client, params, checks, provider }) {
        const response = await client.oauthCallback(provider.callbackUrl, params, checks, {
          exchangeBody: {
            client_key: options.clientId,
            client_secret: options.clientSecret,
          },
        });
        return { tokens: response };
      },
    },
    userinfo: {
      url: 'https://open.tiktokapis.com/v2/user/info/',
      async request({ tokens, provider }) {
        const response = await fetch(provider.userinfo?.url as string, {
          headers: {
            Authorization: `Bearer ${tokens.access_token}`,
          },
        });
        return await response.json();
      },
    },
    profile(profile) {
      return {
        id: profile.data.user.open_id,
        name: profile.data.user.display_name,
        email: profile.data.user.email,
        image: profile.data.user.avatar_url,
      };
    },
    ...options,
  };
}

import { Provider } from 'next-auth/providers';

export default function InstagramProvider(options: {
  clientId: string;
  clientSecret: string;
}): Provider {
  return {
    id: 'instagram',
    name: 'Instagram',
    type: 'oauth',
    authorization: {
      url: 'https://api.instagram.com/oauth/authorize',
      params: {
        scope: 'user_profile,user_media',
        response_type: 'code',
        client_id: options.clientId,
      },
    },
    token: {
      url: 'https://api.instagram.com/oauth/access_token',
      async request({ client, params, checks, provider }) {
        const response = await client.oauthCallback(provider.callbackUrl, params, checks, {
          exchangeBody: {
            client_id: options.clientId,
            client_secret: options.clientSecret,
          },
        });
        return { tokens: response };
      },
    },
    userinfo: {
      url: 'https://graph.instagram.com/me',
      async request({ tokens, provider }) {
        const response = await fetch(`${provider.userinfo?.url as string}?fields=id,username,account_type&access_token=${tokens.access_token}`);
        return await response.json();
      },
    },
    profile(profile) {
      return {
        id: profile.id,
        name: profile.username,
        email: null, // Instagram doesn't provide email
        image: null, // Instagram doesn't provide profile image in basic API
      };
    },
    ...options,
  };
}

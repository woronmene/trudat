import { useSession, signIn as nextAuthSignIn, signOut as nextAuthSignOut } from 'next-auth/react';
import * as Google from 'expo-auth-session/providers/google';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Platform } from 'react-native';

export function useAuth() {
  const { data: session, status } = useSession();
  
  // Google Sign-In configuration
  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest({
    clientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID!,
  });

  const signIn = async (email: string, password: string) => {
    try {
      const result = await nextAuthSignIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        return { success: false, error: result.error };
      }

      return { success: true };
    } catch (error) {
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const register = async (email: string, username: string, password: string) => {
    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.message || 'Registration failed' };
      }

      // Auto sign in after successful registration
      const signInResult = await signIn(email, password);
      return signInResult;
    } catch (error) {
      return { success: false, error: 'Registration failed' };
    }
  };

  const signInWithGoogle = async () => {
    try {
      const result = await googlePromptAsync();
      
      if (result.type === 'success') {
        const { authentication } = result;
        
        // Send the ID token to our backend
        const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/mobile/social`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: 'google',
            token: authentication?.idToken,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          return { success: false, error: data.error || 'Google sign-in failed' };
        }

        // Store the mobile token for future API calls
        // You might want to use AsyncStorage or SecureStore here
        return { success: true, user: data.user, token: data.accessToken };
      } else {
        return { success: false, error: 'Google sign-in was cancelled' };
      }
    } catch (error) {
      console.error('Google sign-in error:', error);
      return { success: false, error: 'Google sign-in failed' };
    }
  };

  const signInWithApple = async () => {
    try {
      // Check if Apple Sign-In is available
      const isAvailable = await AppleAuthentication.isAvailableAsync();
      if (!isAvailable) {
        return { success: false, error: 'Apple Sign-In is not available on this device' };
      }

      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (credential.identityToken) {
        // Send the identity token to our backend
        const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/auth/mobile/social`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: 'apple',
            token: credential.identityToken,
            email: credential.email,
            name: credential.fullName ? 
              `${credential.fullName.givenName || ''} ${credential.fullName.familyName || ''}`.trim() : 
              undefined,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          return { success: false, error: data.error || 'Apple sign-in failed' };
        }

        // Store the mobile token for future API calls
        return { success: true, user: data.user, token: data.accessToken };
      } else {
        return { success: false, error: 'Apple sign-in failed to get identity token' };
      }
    } catch (error: any) {
      if (error.code === 'ERR_CANCELED') {
        return { success: false, error: 'Apple sign-in was cancelled' };
      }
      console.error('Apple sign-in error:', error);
      return { success: false, error: 'Apple sign-in failed' };
    }
  };

  const signOut = async () => {
    await nextAuthSignOut({ redirect: false });
  };
  
  return {
    user: session?.user || null,
    isAuthenticated: !!session,
    isLoading: status === 'loading',
    isLoggedIn: !!session,
    signIn,
    register,
    signInWithGoogle,
    signInWithApple,
    signOut,
    // Google Sign-In state
    googleRequest,
    googleResponse,
  };
}
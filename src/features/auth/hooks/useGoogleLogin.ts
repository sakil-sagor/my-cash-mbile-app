import { useCallback, useEffect, useRef, useState } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import type { AuthSessionResult } from 'expo-auth-session';
import { useMutation } from '@tanstack/react-query';
import { googleLoginApi } from '../api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { getGoogleClientConfig, isGoogleSignInConfigured } from '@/config/google';

WebBrowser.maybeCompleteAuthSession();

function getOAuthResponseError(
  response: AuthSessionResult | null,
): string | undefined {
  if (!response) {
    return undefined;
  }

  if (response.type === 'cancel' || response.type === 'dismiss') {
    return 'Google sign-in was cancelled.';
  }

  if (response.type === 'error') {
    const oauthError = response.error;
    if (
      oauthError &&
      typeof oauthError === 'object' &&
      'message' in oauthError &&
      typeof oauthError.message === 'string'
    ) {
      return oauthError.message;
    }
    return 'Google sign-in failed. Please try again.';
  }

  if (response.type === 'success' && !response.params.id_token) {
    return 'Google did not return an ID token. Check your OAuth client configuration.';
  }

  return undefined;
}

export function useGoogleLogin() {
  const setSession = useAuthStore((state) => state.setSession);
  const processedTokenRef = useRef<string | null>(null);
  const [oauthError, setOauthError] = useState<string | undefined>();
  const { webClientId, iosClientId, androidClientId } = getGoogleClientConfig();

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest({
    webClientId: webClientId || undefined,
    iosClientId: iosClientId || undefined,
    androidClientId: androidClientId || undefined,
  });

  const mutation = useMutation({
    mutationFn: (idToken: string) => googleLoginApi(idToken),
    onSuccess: async (data) => {
      await setSession(
        { ...data.user, hasPassword: false },
        data.accessToken,
        data.refreshToken,
      );
    },
  });

  useEffect(() => {
    const responseError = getOAuthResponseError(response);
    if (responseError) {
      setOauthError(responseError);
      return;
    }

    if (response?.type !== 'success') {
      return;
    }

    const idToken = response.params.id_token;
    if (!idToken || processedTokenRef.current === idToken) {
      return;
    }

    setOauthError(undefined);
    processedTokenRef.current = idToken;
    mutation.mutate(idToken);
  }, [response, mutation]);

  const signInWithGoogle = useCallback(async () => {
    setOauthError(undefined);
    mutation.reset();

    if (!isGoogleSignInConfigured()) {
      throw new Error('Google Sign-In is not configured. Add client IDs to your .env file.');
    }
    if (!request) {
      throw new Error('Google Sign-In is not ready yet. Please try again.');
    }
    await promptAsync();
  }, [promptAsync, request, mutation]);

  return {
    signInWithGoogle,
    isConfigured: isGoogleSignInConfigured(),
    isReady: Boolean(request),
    isPending: mutation.isPending,
    isError: Boolean(oauthError) || mutation.isError,
    error: oauthError ?? mutation.error,
  };
}

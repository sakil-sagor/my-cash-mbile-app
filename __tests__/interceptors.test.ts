import type { InternalAxiosRequestConfig } from 'axios';
import { apiClient } from '@/services/api/client';
import { setupInterceptors } from '@/services/api/interceptors';
import { setGuestCredentials } from '@/services/storage/guest-storage';
import { setTokens } from '@/services/storage/token-manager';
import { resetSecureStoreMemory } from './setup';

describe('API interceptors', () => {
  const onRegisteredUnauthorized = jest.fn();
  const onGuestUnauthorized = jest.fn();

  beforeEach(() => {
    resetSecureStoreMemory();
    apiClient.interceptors.request.clear();
    apiClient.interceptors.response.clear();
    setupInterceptors({ onRegisteredUnauthorized, onGuestUnauthorized });
  });

  async function runRequestInterceptor(
    config: Partial<InternalAxiosRequestConfig>,
  ): Promise<InternalAxiosRequestConfig> {
    const handler = apiClient.interceptors.request as unknown as {
      handlers: Array<{
        fulfilled?: (
          value: InternalAxiosRequestConfig,
        ) => Promise<InternalAxiosRequestConfig> | InternalAxiosRequestConfig;
      }>;
    };
    const interceptor = handler.handlers.find((item) => item.fulfilled);
    if (!interceptor?.fulfilled) {
      throw new Error('Request interceptor was not registered');
    }

    return interceptor.fulfilled({
      headers: {},
      ...config,
    } as InternalAxiosRequestConfig);
  }

  it('sends the guest credential when no access token exists', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    const config = await runRequestInterceptor({ url: '/api/v1/transactions' });

    expect(config.headers['X-Guest-Credential']).toBe('guest-secret');
    expect(config.headers.Authorization).toBeUndefined();
  });

  it('prefers the registered bearer token over the guest credential', async () => {
    await setTokens({ accessToken: 'access-token', refreshToken: 'refresh' });
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    const config = await runRequestInterceptor({ url: '/api/v1/transactions' });

    expect(config.headers.Authorization).toBe('Bearer access-token');
    expect(config.headers['X-Guest-Credential']).toBeUndefined();
  });

  it('sends both credentials for migration requests', async () => {
    await setTokens({ accessToken: 'access-token', refreshToken: 'refresh' });
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    const config = await runRequestInterceptor({
      url: '/api/v1/guest/migrations/preview',
      _dualAuth: true,
    });

    expect(config.headers.Authorization).toBe('Bearer access-token');
    expect(config.headers['X-Guest-Credential']).toBe('guest-secret');
  });

  it('does not treat a guest 401 as a registered logout', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    const handler = apiClient.interceptors.response as unknown as {
      handlers: Array<{
        rejected?: (error: unknown) => Promise<unknown>;
      }>;
    };
    const interceptor = handler.handlers.find((item) => item.rejected);
    if (!interceptor?.rejected) {
      throw new Error('Response interceptor was not registered');
    }

    await expect(
      interceptor.rejected({
        response: { status: 401 },
        config: { url: '/api/v1/transactions', headers: {} },
      }),
    ).rejects.toBeTruthy();

    expect(onGuestUnauthorized).toHaveBeenCalledTimes(1);
    expect(onRegisteredUnauthorized).not.toHaveBeenCalled();
  });

  it('does not restore a guest session when no guest credential is stored', async () => {
    const handler = apiClient.interceptors.response as unknown as {
      handlers: Array<{
        rejected?: (error: unknown) => Promise<unknown>;
      }>;
    };
    const interceptor = handler.handlers.find((item) => item.rejected);
    if (!interceptor?.rejected) {
      throw new Error('Response interceptor was not registered');
    }

    await expect(
      interceptor.rejected({
        response: { status: 401 },
        config: { url: '/api/v1/transactions', headers: {} },
      }),
    ).rejects.toBeTruthy();

    expect(onGuestUnauthorized).not.toHaveBeenCalled();
    expect(onRegisteredUnauthorized).not.toHaveBeenCalled();
  });

  it('does not attach credentials to public guest session creation', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    const config = await runRequestInterceptor({
      url: '/api/v1/guest/sessions',
      _skipAuth: true,
    });

    expect(config.headers.Authorization).toBeUndefined();
    expect(config.headers['X-Guest-Credential']).toBeUndefined();
  });
});

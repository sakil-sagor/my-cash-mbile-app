import { resetSecureStoreMemory } from './setup';
import { queryClient } from '@/providers/AppProviders';
import { useAuthStore } from '@/store/auth.store';
import {
  createGuestSessionApi,
  getGuestMeApi,
} from '@/features/guest/api/guest.api';
import { setGuestCredentials } from '@/services/storage/guest-storage';
import { setTokens } from '@/services/storage/token-manager';
import { apiClient } from '@/services/api/client';

jest.mock('@/features/guest/api/guest.api', () => ({
  createGuestSessionApi: jest.fn(),
  getGuestMeApi: jest.fn(),
}));

jest.mock('@/providers/AppProviders', () => ({
  queryClient: {
    clear: jest.fn(),
  },
}));

const createGuestSessionApiMock = jest.mocked(createGuestSessionApi);
const getGuestMeApiMock = jest.mocked(getGuestMeApi);

function resetAuthStore(): void {
  useAuthStore.setState({
    user: null,
    guest: null,
    sessionKind: null,
    isAuthenticated: null,
    isHydrating: false,
    hasHydratedOnce: false,
    sessionNotice: null,
    migrationRequired: false,
    migrationInProgress: false,
  });
}

describe('guest session hydration', () => {
  beforeEach(() => {
    resetSecureStoreMemory();
    resetAuthStore();
    createGuestSessionApiMock.mockResolvedValue({
      guestProfileId: 'guest-1',
      displayName: 'Guest 1001',
      displayNumber: 1001,
      guestCredential: 'guest-secret',
      status: 'ACTIVE',
    });
    getGuestMeApiMock.mockResolvedValue({
      guestProfileId: 'guest-1',
      displayName: 'Guest 1001',
      displayNumber: 1001,
      status: 'ACTIVE',
      createdAt: '2026-12-27T00:00:00.000Z',
    });
  });

  it('creates a guest session when no credentials exist', async () => {
    await useAuthStore.getState().hydrate();

    expect(createGuestSessionApiMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().sessionKind).toBe('guest');
    expect(useAuthStore.getState().guest?.displayName).toBe('Guest 1001');
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('restores a stored guest credential', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    await useAuthStore.getState().hydrate();

    expect(getGuestMeApiMock).toHaveBeenCalledTimes(1);
    expect(createGuestSessionApiMock).not.toHaveBeenCalled();
    expect(useAuthStore.getState().sessionKind).toBe('guest');
    expect(useAuthStore.getState().guest?.guestProfileId).toBe('guest-1');
  });

  it('marks migration required after registered login while a guest credential exists', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });

    await useAuthStore.getState().setSession(
      {
        id: 'user-1',
        email: 'user@example.com',
        name: 'User',
        hasPassword: true,
      },
      'access',
      'refresh',
    );

    expect(useAuthStore.getState().sessionKind).toBe('registered');
    expect(useAuthStore.getState().migrationRequired).toBe(true);
    expect(queryClient.clear).toHaveBeenCalled();
  });

  it('clears cache and restores a guest session after registered logout', async () => {
    await setTokens({ accessToken: 'access', refreshToken: 'refresh' });
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });
    useAuthStore.setState({
      sessionKind: 'registered',
      isAuthenticated: true,
      user: {
        id: 'user-1',
        email: 'user@example.com',
        name: 'User',
        hasPassword: true,
        createdAt: null,
      },
    });

    await useAuthStore.getState().logout();

    expect(queryClient.clear).toHaveBeenCalled();
    expect(useAuthStore.getState().sessionKind).toBe('guest');
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('clears guest credentials after a successful migration', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });
    useAuthStore.setState({
      sessionKind: 'registered',
      migrationRequired: true,
      guest: {
        guestProfileId: 'guest-1',
        displayName: 'Guest 1001',
        displayNumber: 1001,
      },
    });

    await useAuthStore.getState().completeMigration();

    expect(useAuthStore.getState().migrationRequired).toBe(false);
    expect(useAuthStore.getState().guest).toBeNull();
    expect(queryClient.clear).toHaveBeenCalled();
  });

  it('hydrates a registered profile when tokens are stored', async () => {
    await setTokens({ accessToken: 'access', refreshToken: 'refresh' });
    jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: {
        success: true,
        data: {
          id: 'user-1',
          email: 'user@example.com',
          name: 'User',
          hasPassword: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      },
    });

    await useAuthStore.getState().hydrate();

    expect(useAuthStore.getState().sessionKind).toBe('registered');
    expect(useAuthStore.getState().user?.email).toBe('user@example.com');
    expect(createGuestSessionApiMock).not.toHaveBeenCalled();
  });

  it('collapses overlapping hydrate calls into one guest session request', async () => {
    createGuestSessionApiMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              guestProfileId: 'guest-1',
              displayName: 'Guest 1001',
              displayNumber: 1001,
              guestCredential: 'guest-secret',
              status: 'ACTIVE',
            });
          }, 20);
        }),
    );

    await Promise.all([
      useAuthStore.getState().hydrate(),
      useAuthStore.getState().hydrate(),
    ]);

    expect(createGuestSessionApiMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().sessionKind).toBe('guest');
  });

  it('fails closed to an unauthenticated recovery state when guest bootstrap fails', async () => {
    createGuestSessionApiMock.mockRejectedValue(new Error('Route not found'));

    await useAuthStore.getState().hydrate();

    expect(createGuestSessionApiMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().hasHydratedOnce).toBe(true);
    expect(useAuthStore.getState().sessionKind).toBeNull();
    expect(useAuthStore.getState().sessionNotice).toBe('Route not found');
  });

  it('restores an invalid guest session once and then fails closed', async () => {
    await setGuestCredentials({
      guestProfileId: 'guest-1',
      guestCredential: 'guest-secret',
    });
    await useAuthStore.getState().hydrate();

    createGuestSessionApiMock.mockClear();
    createGuestSessionApiMock.mockRejectedValue(new Error('Route not found'));

    await useAuthStore.getState().restoreInvalidGuestSession();
    await useAuthStore.getState().restoreInvalidGuestSession();

    expect(createGuestSessionApiMock).toHaveBeenCalledTimes(1);
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().sessionKind).toBeNull();
  });
});

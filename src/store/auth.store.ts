import { create } from 'zustand';
import { apiClient } from '@/services/api/client';
import { setupInterceptors } from '@/services/api/interceptors';
import { endpoints } from '@/services/api/endpoints';
import {
  clearTokens,
  getAccessToken,
  hasStoredTokens,
  setTokens,
} from '@/services/storage/token-manager';
import {
  clearGuestCredentials,
  getGuestCredentials,
  setGuestCredentials,
} from '@/services/storage/guest-storage';
import {
  createGuestSessionApi,
  getGuestMeApi,
} from '@/features/guest/api/guest.api';
import { queryClient } from '@/providers/AppProviders';
import type { ApiSuccessResponse, UserProfileDto } from '@/types/api.types';
import type { AuthUser } from '@/features/auth/types/auth.types';

export type SessionKind = 'guest' | 'registered';

interface GuestIdentity {
  guestProfileId: string;
  displayName: string;
  displayNumber: number;
}

interface AuthState {
  user: AuthUser | null;
  guest: GuestIdentity | null;
  sessionKind: SessionKind | null;
  isAuthenticated: boolean | null;
  isHydrating: boolean;
  sessionNotice: string | null;
  migrationRequired: boolean;
  migrationInProgress: boolean;
  hydrate: () => Promise<void>;
  setSession: (
    user: {
      id: string;
      email: string;
      name: string | null;
      hasPassword?: boolean;
      createdAt?: string | null;
    },
    accessToken: string,
    refreshToken: string,
  ) => Promise<void>;
  fetchProfile: () => Promise<void>;
  updateLocalUser: (patch: Partial<Pick<AuthUser, 'name' | 'hasPassword'>>) => void;
  logout: () => Promise<void>;
  completeMigration: () => Promise<void>;
  setMigrationInProgress: (value: boolean) => void;
  clearSessionNotice: () => void;
}

let interceptorsInitialized = false;

function initInterceptors(get: () => AuthState): void {
  if (interceptorsInitialized) return;
  setupInterceptors({
    onRegisteredUnauthorized: () => {
      void get().logout();
    },
    onGuestUnauthorized: () => {
      void get().hydrate();
    },
  });
  interceptorsInitialized = true;
}

async function startGuestSession(
  notice?: string,
): Promise<Pick<AuthState, 'guest' | 'sessionKind' | 'sessionNotice'>> {
  const session = await createGuestSessionApi();
  await setGuestCredentials({
    guestProfileId: session.guestProfileId,
    guestCredential: session.guestCredential,
  });

  return {
    guest: {
      guestProfileId: session.guestProfileId,
      displayName: session.displayName,
      displayNumber: session.displayNumber,
    },
    sessionKind: 'guest',
    sessionNotice: notice ?? null,
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  guest: null,
  sessionKind: null,
  isAuthenticated: null,
  isHydrating: false,
  sessionNotice: null,
  migrationRequired: false,
  migrationInProgress: false,

  hydrate: async () => {
    set({ isHydrating: true });
    initInterceptors(get);

    try {
      const hasTokens = await hasStoredTokens();
      if (hasTokens) {
        await get().fetchProfile();
        const guestCredentials = await getGuestCredentials();
        set({
          sessionKind: 'registered',
          isAuthenticated: true,
          isHydrating: false,
          migrationRequired: Boolean(guestCredentials),
        });
        return;
      }

      const storedGuest = await getGuestCredentials();
      if (storedGuest) {
        try {
          const profile = await getGuestMeApi();
          set({
            user: null,
            guest: {
              guestProfileId: profile.guestProfileId,
              displayName: profile.displayName,
              displayNumber: profile.displayNumber,
            },
            sessionKind: 'guest',
            isAuthenticated: true,
            isHydrating: false,
            migrationRequired: false,
          });
          return;
        } catch {
          await clearGuestCredentials();
          const guestState = await startGuestSession(
            'Previous guest data could not be restored. A new guest session was created.',
          );
          queryClient.clear();
          set({
            user: null,
            ...guestState,
            isAuthenticated: true,
            isHydrating: false,
            migrationRequired: false,
          });
          return;
        }
      }

      const guestState = await startGuestSession();
      set({
        user: null,
        ...guestState,
        isAuthenticated: true,
        isHydrating: false,
        migrationRequired: false,
      });
    } catch {
      await clearTokens();
      try {
        const guestState = await startGuestSession(
          'Unable to restore the previous session. Continuing as a guest.',
        );
        set({
          user: null,
          ...guestState,
          isAuthenticated: true,
          isHydrating: false,
          migrationRequired: false,
        });
      } catch {
        set({
          user: null,
          guest: null,
          sessionKind: null,
          isAuthenticated: false,
          isHydrating: false,
        });
      }
    }
  },

  setSession: async (user, accessToken, refreshToken) => {
    await setTokens({ accessToken, refreshToken });
    queryClient.clear();
    const guestCredentials = await getGuestCredentials();
    set({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        hasPassword: user.hasPassword ?? false,
        createdAt: user.createdAt ?? null,
      },
      sessionKind: 'registered',
      isAuthenticated: true,
      migrationRequired: Boolean(guestCredentials),
    });
  },

  fetchProfile: async () => {
    const token = await getAccessToken();
    if (!token) {
      throw new Error('No access token');
    }

    const response = await apiClient.get<ApiSuccessResponse<UserProfileDto>>(
      endpoints.users.me,
    );

    const profile = response.data.data;
    set({
      user: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        hasPassword: profile.hasPassword,
        createdAt: profile.createdAt,
      },
      sessionKind: 'registered',
      isAuthenticated: true,
    });
  },

  updateLocalUser: (patch) => {
    const current = get().user;
    if (!current) {
      return;
    }

    set({
      user: {
        ...current,
        ...patch,
      },
    });
  },

  logout: async () => {
    await clearTokens();
    queryClient.clear();
    set({
      user: null,
      sessionKind: null,
      isAuthenticated: null,
      migrationRequired: false,
      migrationInProgress: false,
    });
    await get().hydrate();
  },

  completeMigration: async () => {
    await clearGuestCredentials();
    queryClient.clear();
    set({
      guest: null,
      migrationRequired: false,
      migrationInProgress: false,
      sessionKind: 'registered',
    });
  },

  setMigrationInProgress: (value) => {
    set({ migrationInProgress: value });
  },

  clearSessionNotice: () => {
    set({ sessionNotice: null });
  },
}));

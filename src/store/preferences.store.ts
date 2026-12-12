import { create } from 'zustand';
import {
  DEFAULT_CURRENCY_CODE,
  isSupportedCurrencyCode,
} from '@/constants/currencies';
import { STORAGE_KEYS } from '@/constants';
import {
  getSecureItem,
  setSecureItem,
} from '@/services/storage/secure-storage';

interface PreferencesState {
  currencyCode: string;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  setCurrency: (code: string) => Promise<void>;
}

export const usePreferencesStore = create<PreferencesState>((set) => ({
  currencyCode: DEFAULT_CURRENCY_CODE,
  isHydrated: false,

  hydrate: async () => {
    try {
      const stored = await getSecureItem(STORAGE_KEYS.CURRENCY);
      if (stored && isSupportedCurrencyCode(stored)) {
        set({ currencyCode: stored, isHydrated: true });
        return;
      }
    } catch {
      // Fall through to default.
    }

    set({ currencyCode: DEFAULT_CURRENCY_CODE, isHydrated: true });
  },

  setCurrency: async (code) => {
    if (!isSupportedCurrencyCode(code)) {
      return;
    }

    await setSecureItem(STORAGE_KEYS.CURRENCY, code);
    set({ currencyCode: code });
  },
}));

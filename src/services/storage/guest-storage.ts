import { STORAGE_KEYS } from '@/constants';
import {
  deleteSecureItem,
  getSecureItem,
  setSecureItem,
} from './secure-storage';

export interface GuestCredentials {
  guestProfileId: string;
  guestCredential: string;
}

export async function getGuestCredentials(): Promise<GuestCredentials | null> {
  const [guestProfileId, guestCredential] = await Promise.all([
    getSecureItem(STORAGE_KEYS.GUEST_PROFILE_ID),
    getSecureItem(STORAGE_KEYS.GUEST_CREDENTIAL),
  ]);

  if (!guestProfileId || !guestCredential) {
    return null;
  }

  return { guestProfileId, guestCredential };
}

export async function getGuestCredential(): Promise<string | null> {
  return getSecureItem(STORAGE_KEYS.GUEST_CREDENTIAL);
}

export async function setGuestCredentials(
  credentials: GuestCredentials,
): Promise<void> {
  await Promise.all([
    setSecureItem(STORAGE_KEYS.GUEST_PROFILE_ID, credentials.guestProfileId),
    setSecureItem(STORAGE_KEYS.GUEST_CREDENTIAL, credentials.guestCredential),
  ]);
}

export async function clearGuestCredentials(): Promise<void> {
  await Promise.all([
    deleteSecureItem(STORAGE_KEYS.GUEST_PROFILE_ID),
    deleteSecureItem(STORAGE_KEYS.GUEST_CREDENTIAL),
  ]);
}

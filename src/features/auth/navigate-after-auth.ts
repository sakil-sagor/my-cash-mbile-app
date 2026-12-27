import { useAuthStore } from '@/store/auth.store';

interface AuthNavigation {
  navigate: (screen: string) => void;
  getState?: () => { routeNames?: readonly string[] };
}

function hasAppRoutes(navigation: AuthNavigation): boolean {
  return navigation.getState?.()?.routeNames?.includes('Tabs') ?? false;
}

export function navigateAfterAuth(navigation: AuthNavigation): void {
  if (!hasAppRoutes(navigation)) {
    return;
  }

  if (useAuthStore.getState().migrationRequired) {
    navigation.navigate('GuestMigrationReview');
    return;
  }

  navigation.navigate('Tabs');
}

export function continueAsGuest(
  navigation: AuthNavigation,
  retryGuestSession: () => void,
): void {
  if (hasAppRoutes(navigation)) {
    navigation.navigate('Tabs');
    return;
  }

  retryGuestSession();
}

import { useAuthStore } from '@/store/auth.store';

interface AuthNavigation {
  navigate: (screen: 'GuestMigrationReview' | 'Tabs') => void;
}

export function navigateAfterAuth(navigation: AuthNavigation): void {
  if (useAuthStore.getState().migrationRequired) {
    navigation.navigate('GuestMigrationReview');
    return;
  }

  navigation.navigate('Tabs');
}

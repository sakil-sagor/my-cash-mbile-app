import { useAuthStore } from '@/store/auth.store';

export function useAuth() {
  const user = useAuthStore((state) => state.user);
  const guest = useAuthStore((state) => state.guest);
  const sessionKind = useAuthStore((state) => state.sessionKind);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isHydrating = useAuthStore((state) => state.isHydrating);
  const hasHydratedOnce = useAuthStore((state) => state.hasHydratedOnce);
  const sessionNotice = useAuthStore((state) => state.sessionNotice);
  const migrationRequired = useAuthStore((state) => state.migrationRequired);
  const migrationInProgress = useAuthStore((state) => state.migrationInProgress);
  const hydrate = useAuthStore((state) => state.hydrate);
  const setSession = useAuthStore((state) => state.setSession);
  const fetchProfile = useAuthStore((state) => state.fetchProfile);
  const updateLocalUser = useAuthStore((state) => state.updateLocalUser);
  const logout = useAuthStore((state) => state.logout);
  const completeMigration = useAuthStore((state) => state.completeMigration);
  const setMigrationInProgress = useAuthStore(
    (state) => state.setMigrationInProgress,
  );
  const clearSessionNotice = useAuthStore((state) => state.clearSessionNotice);

  return {
    user,
    guest,
    sessionKind,
    isGuest: sessionKind === 'guest',
    isAuthenticated,
    isHydrating,
    hasHydratedOnce,
    sessionNotice,
    migrationRequired,
    migrationInProgress,
    hydrate,
    setSession,
    fetchProfile,
    updateLocalUser,
    logout,
    completeMigration,
    setMigrationInProgress,
    clearSessionNotice,
  };
}

import {
  continueAsGuest,
  navigateAfterAuth,
} from '@/features/auth/navigate-after-auth';
import { useAuthStore } from '@/store/auth.store';

describe('post-login navigation', () => {
  it('does not bounce a recovery login back to Tabs or review', () => {
    const navigate = jest.fn();
    useAuthStore.setState({ migrationRequired: false });

    navigateAfterAuth({
      navigate,
      getState: () => ({ routeNames: ['Login', 'Register'] }),
    });

    expect(navigate).not.toHaveBeenCalled();
  });

  it('opens migration review after login only when the app stack is mounted', () => {
    const navigate = jest.fn();
    useAuthStore.setState({ migrationRequired: true });

    navigateAfterAuth({
      navigate,
      getState: () => ({
        routeNames: ['Tabs', 'Login', 'Register', 'GuestMigrationReview'],
      }),
    });

    expect(navigate).toHaveBeenCalledWith('GuestMigrationReview');
  });

  it('retries guest bootstrap from the recovery Login screen', () => {
    const navigate = jest.fn();
    const retryGuestSession = jest.fn();

    continueAsGuest(
      {
        navigate,
        getState: () => ({ routeNames: ['Login', 'Register'] }),
      },
      retryGuestSession,
    );

    expect(retryGuestSession).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });
});

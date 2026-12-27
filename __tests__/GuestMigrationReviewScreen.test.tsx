import {
  render,
  screen,
  userEvent,
  waitFor,
} from '@testing-library/react-native';
import { GuestMigrationReviewScreen } from '@/features/guest/screens/GuestMigrationReviewScreen';
import {
  confirmGuestMigrationApi,
  previewGuestMigrationApi,
  type MigrationPreviewDto,
} from '@/features/guest/api/migration.api';

const mockCompleteMigration = jest.fn();
const mockSetMigrationInProgress = jest.fn();

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    completeMigration: mockCompleteMigration,
    setMigrationInProgress: mockSetMigrationInProgress,
  }),
}));

jest.mock('@/features/guest/api/migration.api', () => ({
  previewGuestMigrationApi: jest.fn(),
  confirmGuestMigrationApi: jest.fn(),
}));

jest.mock('@/utils/money.util', () => ({
  useFormatMoney: () => ({
    formatAmount: (amount: string) => `€${amount}`,
  }),
}));

const previewGuestMigrationApiMock = jest.mocked(previewGuestMigrationApi);
const confirmGuestMigrationApiMock = jest.mocked(confirmGuestMigrationApi);

const preview: MigrationPreviewDto = {
  migrationId: 'mig-1',
  snapshotVersion: 'snap-1',
  guestProfileId: 'guest-1',
  userId: 'user-1',
  case: 'EXISTING_ACCOUNT',
  guestTransactionCount: 2,
  registeredTransactionCount: 1,
  nonConflictingDates: ['2026-11-21'],
  conflictingDates: ['2026-11-15'],
  autoMergeDates: ['2026-11-21'],
  estimatedTransferCount: 2,
  estimatedReplaceCount: 1,
  categoryMappings: [],
  conflictDates: [
    {
      date: '2026-11-15',
      existing: [
        {
          id: 'tx-user',
          type: 'INCOME',
          amount: '500.00',
          amountCents: 50000,
          categoryId: 'cat-user',
          category: { id: 'cat-user', name: 'Salary', icon: 'cash', type: 'INCOME' },
          personName: null,
          note: null,
          date: '2026-11-15T12:00:00.000Z',
          createdAt: '2026-11-15T12:00:00.000Z',
          updatedAt: '2026-11-15T12:00:00.000Z',
        },
      ],
      guest: [
        {
          id: 'tx-guest',
          type: 'INCOME',
          amount: '200.00',
          amountCents: 20000,
          categoryId: 'cat-guest',
          category: {
            id: 'cat-guest',
            name: 'Salary',
            icon: 'cash',
            type: 'INCOME',
          },
          personName: null,
          note: null,
          date: '2026-11-15T12:00:00.000Z',
          createdAt: '2026-11-15T12:00:00.000Z',
          updatedAt: '2026-11-15T12:00:00.000Z',
        },
      ],
    },
  ],
};

const navigation = {
  navigate: jest.fn(),
} as never;

describe('GuestMigrationReviewScreen', () => {
  beforeEach(() => {
    previewGuestMigrationApiMock.mockResolvedValue(preview);
    confirmGuestMigrationApiMock.mockResolvedValue({
      migrationId: 'mig-1',
      status: 'COMPLETED',
      transferredTransactionCount: 1,
      reusedCategoryCount: 1,
      transferredCategoryCount: 0,
    });
  });

  it('requires a Keep Existing or Keep Guest choice before confirm', async () => {
    const user = userEvent.setup();
    await render(
      <GuestMigrationReviewScreen
        navigation={navigation}
        route={{ key: 'review', name: 'GuestMigrationReview' } as never}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Keep Guest')).toBeTruthy();
    });

    expect(
      screen.getByRole('button', { name: 'Confirm migration' }),
    ).toBeDisabled();

    await user.press(screen.getByText('Keep Guest'));

    expect(
      screen.getByText(
        "Keep Guest permanently replaces this account's existing transactions for this date.",
      ),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Confirm migration' }),
    ).not.toBeDisabled();
  });

  it('confirms migration and returns to the app', async () => {
    const user = userEvent.setup();
    await render(
      <GuestMigrationReviewScreen
        navigation={navigation}
        route={{ key: 'review', name: 'GuestMigrationReview' } as never}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Keep Existing')).toBeTruthy();
    });

    await user.press(screen.getByText('Keep Existing'));
    await user.press(screen.getByText('Confirm migration'));

    await waitFor(() => {
      expect(confirmGuestMigrationApiMock).toHaveBeenCalledWith({
        migrationId: 'mig-1',
        snapshotVersion: 'snap-1',
        choices: [{ date: '2026-11-15', keep: 'EXISTING' }],
      });
    });
    expect(mockCompleteMigration).toHaveBeenCalled();
  });

  it('reloads the preview after a stale confirm', async () => {
    const staleError = {
      isAxiosError: true,
      response: {
        data: {
          success: false,
          error: { code: 'STALE_MIGRATION_PREVIEW', message: 'stale' },
        },
      },
    };
    confirmGuestMigrationApiMock.mockRejectedValueOnce(staleError);

    const user = userEvent.setup();
    await render(
      <GuestMigrationReviewScreen
        navigation={navigation}
        route={{ key: 'review', name: 'GuestMigrationReview' } as never}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Keep Existing')).toBeTruthy();
    });

    await user.press(screen.getByText('Keep Existing'));
    await user.press(screen.getByText('Confirm migration'));

    await waitFor(() => {
      expect(previewGuestMigrationApiMock).toHaveBeenCalledTimes(2);
    });
    expect(screen.getByText('Keep Existing')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Confirm migration' }),
    ).toBeDisabled();
  });

  it('keeps retry available when preview fails', async () => {
    previewGuestMigrationApiMock.mockRejectedValueOnce(new Error('network'));

    const user = userEvent.setup();
    await render(
      <GuestMigrationReviewScreen
        navigation={navigation}
        route={{ key: 'review', name: 'GuestMigrationReview' } as never}
      />,
    );

    await waitFor(() => {
      expect(screen.getByText('Retry preview')).toBeTruthy();
    });

    previewGuestMigrationApiMock.mockResolvedValue(preview);
    await user.press(screen.getByText('Retry preview'));

    await waitFor(() => {
      expect(screen.getByText('Confirm migration')).toBeTruthy();
    });
  });
});

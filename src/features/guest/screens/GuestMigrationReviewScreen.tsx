import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { colors, radii, spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import type { AppStackParamList } from '@/navigation/types';
import { parseApiError } from '@/utils/error.util';
import { formatDisplayDate } from '@/utils/date.util';
import { useFormatMoney } from '@/utils/money.util';
import {
  confirmGuestMigrationApi,
  previewGuestMigrationApi,
  type MigrationKeepChoice,
  type MigrationPreviewDto,
} from '../api/migration.api';
import { isAxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types/api.types';

type Props = NativeStackScreenProps<AppStackParamList, 'GuestMigrationReview'>;

export function GuestMigrationReviewScreen({ navigation }: Props) {
  const { completeMigration, setMigrationInProgress } = useAuth();
  const { formatAmount } = useFormatMoney();
  const [preview, setPreview] = useState<MigrationPreviewDto | null>(null);
  const [choices, setChoices] = useState<Record<string, MigrationKeepChoice>>(
    {},
  );
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPreview = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const nextPreview = await previewGuestMigrationApi();
      setPreview(nextPreview);
      setChoices({});
    } catch (error) {
      setErrorMessage(parseApiError(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPreview();
  }, [loadPreview]);

  const allConflictsChosen = useMemo(() => {
    if (!preview) return false;
    return preview.conflictingDates.every((date) => Boolean(choices[date]));
  }, [choices, preview]);

  async function handleConfirm() {
    if (!preview || !allConflictsChosen || confirming) {
      return;
    }

    setConfirming(true);
    setMigrationInProgress(true);
    setErrorMessage(null);

    try {
      await confirmGuestMigrationApi({
        migrationId: preview.migrationId,
        snapshotVersion: preview.snapshotVersion,
        choices: preview.conflictingDates.map((date) => ({
          date,
          keep: choices[date]!,
        })),
      });
      await completeMigration();
      navigation.navigate('Tabs');
    } catch (error) {
      const code = isAxiosError<ApiErrorResponse>(error)
        ? error.response?.data.error.code
        : undefined;
      if (code === 'STALE_MIGRATION_PREVIEW') {
        setErrorMessage(
          'Your data changed after this preview. Review the updated result.',
        );
        await loadPreview();
      } else {
        setErrorMessage(parseApiError(error));
      }
    } finally {
      setConfirming(false);
      setMigrationInProgress(false);
    }
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Move guest data</Text>
        <Text style={styles.subtitle}>
          Guest transactions can be merged into this account. Dates without a
          conflict are combined automatically. A conflict is a Europe/Madrid
          calendar date that already has transactions in both places.
        </Text>

        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

        {preview ? (
          <>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Preview</Text>
              <Text style={styles.meta}>
                Guest transactions: {preview.guestTransactionCount}
              </Text>
              <Text style={styles.meta}>
                Account transactions: {preview.registeredTransactionCount}
              </Text>
              <Text style={styles.meta}>
                Dates that merge automatically: {preview.autoMergeDates.length}
              </Text>
              <Text style={styles.meta}>
                Conflicting dates: {preview.conflictingDates.length}
              </Text>
            </View>

            {preview.conflictDates.map((conflict) => (
              <View key={conflict.date} style={styles.card}>
                <Text style={styles.cardTitle}>
                  {formatDisplayDate(`${conflict.date}T12:00:00.000Z`)}
                </Text>
                <Text style={styles.sectionLabel}>Current account</Text>
                {conflict.existing.map((item) => (
                  <Text key={item.id} style={styles.row}>
                    {item.type} {formatAmount(item.amount)} · {item.category.name}
                  </Text>
                ))}
                <Text style={styles.sectionLabel}>Guest data</Text>
                {conflict.guest.map((item) => (
                  <Text key={item.id} style={styles.row}>
                    {item.type} {formatAmount(item.amount)} · {item.category.name}
                  </Text>
                ))}

                <View style={styles.choiceRow}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      setChoices((current) => ({
                        ...current,
                        [conflict.date]: 'EXISTING',
                      }))
                    }
                    style={[
                      styles.choice,
                      choices[conflict.date] === 'EXISTING'
                        ? styles.choiceSelected
                        : null,
                    ]}
                  >
                    <Text style={styles.choiceText}>Keep Existing</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() =>
                      setChoices((current) => ({
                        ...current,
                        [conflict.date]: 'GUEST',
                      }))
                    }
                    style={[
                      styles.choice,
                      choices[conflict.date] === 'GUEST'
                        ? styles.choiceSelected
                        : null,
                    ]}
                  >
                    <Text style={styles.choiceText}>Keep Guest</Text>
                  </Pressable>
                </View>

                {choices[conflict.date] === 'GUEST' ? (
                  <Text style={styles.warning}>
                    Keep Guest permanently replaces this account&apos;s existing
                    transactions for this date.
                  </Text>
                ) : null}
              </View>
            ))}

            <Button
              title="Confirm migration"
              loading={confirming}
              disabled={!allConflictsChosen}
              onPress={() => {
                void handleConfirm();
              }}
            />
            <Button
              title="Decide later"
              variant="secondary"
              disabled={confirming}
              onPress={() => navigation.navigate('Tabs')}
            />
          </>
        ) : (
          <Button title="Retry preview" onPress={() => void loadPreview()} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl,
    gap: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.textSecondary,
  },
  error: {
    color: colors.error,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  sectionLabel: {
    marginTop: spacing.sm,
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  row: {
    fontSize: 14,
    color: colors.text,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  choice: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingVertical: 10,
    alignItems: 'center',
  },
  choiceSelected: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  choiceText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  warning: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.expense,
  },
});

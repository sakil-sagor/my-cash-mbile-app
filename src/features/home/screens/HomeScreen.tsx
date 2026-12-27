import { BalanceHero } from '@/features/home/components/BalanceHero';
import { IncomeExpenseStrip } from '@/features/home/components/IncomeExpenseStrip';
import { TransactionListItem } from '@/features/transaction/components/TransactionListItem';
import {
  useTransactions,
  useTransactionSummary,
} from '@/features/transaction/hooks/useTransactions';
import { colors, radii, spacing, typography } from '@/constants/theme';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import type { TransactionDto } from '@/types/api.types';
import {
  formatMonthYear,
  getMadridMonthEnd,
  getMadridMonthStart,
} from '@/utils/date.util';
import { useFormatMoney } from '@/utils/money.util';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type HomeNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabParamList, 'Home'>,
  NativeStackNavigationProp<AppStackParamList>
>;

export function HomeScreen() {
  const navigation = useNavigation<HomeNavigation>();
  const { formatAmount, zeroAmount } = useFormatMoney();

  const [monthAnchor, setMonthAnchor] = useState(() => new Date());
  const monthLabel = useMemo(() => formatMonthYear(monthAnchor), [monthAnchor]);

  useFocusEffect(
    useCallback(() => {
      setMonthAnchor(new Date());
    }, []),
  );

  const monthParams = useMemo(
    () => ({
      startDate: getMadridMonthStart(monthAnchor),
      endDate: getMadridMonthEnd(monthAnchor),
    }),
    [monthAnchor],
  );

  const listParams = useMemo(
    () => ({
      ...monthParams,
      page: 1,
      limit: 50,
    }),
    [monthParams],
  );

  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useTransactionSummary(monthParams);

  const {
    data: transactionsData,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
    isFetching: isTransactionsFetching,
    refetch: refetchTransactions,
    error: transactionsError,
  } = useTransactions(listParams);

  const balanceAmount = summary
    ? formatAmount(summary.totalBalance)
    : zeroAmount;
  const incomeAmount = summary
    ? formatAmount(summary.totalIncome)
    : zeroAmount;
  const expenseAmount = summary
    ? formatAmount(summary.totalExpense)
    : zeroAmount;

  const items = transactionsData?.items ?? [];
  const isRefreshing =
    (isSummaryFetching || isTransactionsFetching) &&
    !isSummaryLoading &&
    !isTransactionsLoading;

  const onRefresh = useCallback(() => {
    void Promise.all([refetchSummary(), refetchTransactions()]);
  }, [refetchSummary, refetchTransactions]);

  const openTransaction = useCallback(
    (transaction: TransactionDto) => {
      navigation.navigate('TransactionDetail', {
        transactionId: transaction.id,
      });
    },
    [navigation],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.scrollArea}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          alwaysBounceVertical
          bounces
          nestedScrollEnabled
          overScrollMode="always"
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[colors.accent]}
              tintColor={colors.accent}
            />
          }
        >
          <View style={styles.header}>
            <Text style={styles.appTitle}>My Cash</Text>
            <Text style={styles.monthLabel}>{monthLabel}</Text>
          </View>

          <View style={styles.summaryBlock}>
            {isSummaryError ? (
              <Text style={styles.errorText}>
                Unable to load monthly summary
              </Text>
            ) : null}

            <BalanceHero
              amount={balanceAmount}
              subtitle="This month"
              isLoading={isSummaryLoading}
            />

            {!isSummaryLoading && !isSummaryError ? (
              <IncomeExpenseStrip
                incomeAmount={incomeAmount}
                expenseAmount={expenseAmount}
              />
            ) : null}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Transactions</Text>
            {!isTransactionsLoading && !isTransactionsError && items.length > 0 ? (
              <Text style={styles.sectionMeta}>
                {items.length} this month
              </Text>
            ) : null}
          </View>

          {isTransactionsLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color={colors.accent} />
            </View>
          ) : null}

          {isTransactionsError ? (
            <View style={styles.emptyState}>
              <Text style={styles.errorText}>
                {transactionsError instanceof Error
                  ? transactionsError.message
                  : 'Unable to load transactions'}
              </Text>
            </View>
          ) : null}

          {!isTransactionsLoading &&
          !isTransactionsError &&
          items.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No transactions this month</Text>
              <Text style={styles.emptyBody}>
                Use the Add button below to create your first transaction.
              </Text>
            </View>
          ) : null}

          {!isTransactionsLoading && !isTransactionsError && items.length > 0 ? (
            <View style={styles.listCard}>
              {items.map((item, index) => (
                <View key={item.id}>
                  {index > 0 ? <View style={styles.rowDivider} /> : null}
                  <TransactionListItem
                    transaction={item}
                    onPress={openTransaction}
                  />
                </View>
              ))}
            </View>
          ) : null}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  scrollArea: {
    flex: 1,
    minHeight: 0,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
    gap: spacing.xl,
  },
  header: {
    gap: spacing.xs,
  },
  appTitle: {
    ...typography.heading,
    color: colors.text,
  },
  monthLabel: {
    ...typography.label,
    color: colors.textSecondary,
  },
  summaryBlock: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.title,
    color: colors.text,
  },
  sectionMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  listCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.lg + 40 + spacing.md,
  },
  emptyState: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyTitle: {
    ...typography.bodyStrong,
    fontSize: 16,
    color: colors.text,
    textAlign: 'center',
  },
  emptyBody: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
  },
});

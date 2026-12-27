import {
  CustomDateRangeFilter,
} from '@/features/home/components/reports/CustomDateRangeFilter';
import { MonthSelector } from '@/features/home/components/reports/MonthSelector';
import { ReportBreakdownSection } from '@/features/home/components/reports/ReportBreakdownSection';
import {
  ReportFilterBar,
  type ReportFilterMode,
} from '@/features/home/components/reports/ReportFilterBar';
import { ReportSummarySection } from '@/features/home/components/reports/ReportSummarySection';
import { TransactionListItem } from '@/features/transaction/components/TransactionListItem';
import {
  useInfiniteTransactions,
  useTransactionSummary,
} from '@/features/transaction/hooks/useTransactions';
import { colors } from '@/constants/theme';
import type { AppStackParamList, AppTabParamList } from '@/navigation/types';
import type { TransactionDto } from '@/types/api.types';
import {
  getMadridDayEnd,
  getMadridDayStart,
  getMadridMonthEnd,
  getMadridMonthStart,
  getMadridTodayDate,
  shiftMadridMonth,
  startOfMadridMonth,
} from '@/utils/date.util';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type ReportsNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<AppTabParamList, 'Reports'>,
  NativeStackNavigationProp<AppStackParamList>
>;

const PAGE_LIMIT = 20;

export function ReportsScreen() {
  const navigation = useNavigation<ReportsNavigation>();
  const [filterMode, setFilterMode] = useState<ReportFilterMode>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(() =>
    startOfMadridMonth(),
  );
  const [draftStartDate, setDraftStartDate] = useState(() =>
    startOfMadridMonth(),
  );
  const [draftEndDate, setDraftEndDate] = useState(() => getMadridTodayDate());
  const [appliedCustomRange, setAppliedCustomRange] = useState(() => ({
    startDate: getMadridMonthStart(),
    endDate: getMadridMonthEnd(),
  }));

  const appliedRange = useMemo(() => {
    if (filterMode === 'monthly') {
      return {
        startDate: getMadridMonthStart(selectedMonth),
        endDate: getMadridMonthEnd(selectedMonth),
      };
    }
    return appliedCustomRange;
  }, [appliedCustomRange, filterMode, selectedMonth]);

  const listParams = useMemo(
    () => ({
      startDate: appliedRange.startDate,
      endDate: appliedRange.endDate,
      limit: PAGE_LIMIT,
    }),
    [appliedRange],
  );

  const {
    data: summary,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useTransactionSummary(appliedRange);

  const {
    data: transactionsPages,
    isLoading: isTransactionsLoading,
    isError: isTransactionsError,
    isFetching: isTransactionsFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch: refetchTransactions,
    error: transactionsError,
  } = useInfiniteTransactions(listParams);

  const items = useMemo(
    () =>
      transactionsPages?.pages.flatMap((page) => page.items) ??
      ([] as TransactionDto[]),
    [transactionsPages],
  );

  const isRefreshing =
    (isSummaryFetching || isTransactionsFetching) &&
    !isSummaryLoading &&
    !isTransactionsLoading &&
    !isFetchingNextPage;

  const onRefresh = useCallback(() => {
    void Promise.all([refetchSummary(), refetchTransactions()]);
  }, [refetchSummary, refetchTransactions]);

  const handleFilterModeChange = useCallback((mode: ReportFilterMode) => {
    setFilterMode(mode);
  }, []);

  const handleApplyCustomRange = useCallback(() => {
    setAppliedCustomRange({
      startDate: getMadridDayStart(draftStartDate),
      endDate: getMadridDayEnd(draftEndDate),
    });
  }, [draftEndDate, draftStartDate]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const openTransaction = useCallback(
    (transaction: TransactionDto) => {
      navigation.navigate('TransactionDetail', {
        transactionId: transaction.id,
      });
    },
    [navigation],
  );

  const listHeader = (
    <View style={styles.headerBlock}>
      <ReportFilterBar mode={filterMode} onChange={handleFilterModeChange} />

      {filterMode === 'monthly' ? (
        <MonthSelector
          selectedMonth={selectedMonth}
          onPrevious={() =>
            setSelectedMonth((current) => shiftMadridMonth(current, -1))
          }
          onNext={() =>
            setSelectedMonth((current) => shiftMadridMonth(current, 1))
          }
        />
      ) : (
        <CustomDateRangeFilter
          startDate={draftStartDate}
          endDate={draftEndDate}
          onStartDateChange={setDraftStartDate}
          onEndDateChange={setDraftEndDate}
          onApply={handleApplyCustomRange}
        />
      )}

      {isSummaryLoading ? (
        <View style={styles.centeredState}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : null}

      {isSummaryError ? (
        <Text style={styles.errorText}>Unable to load report summary</Text>
      ) : null}

      {summary ? (
        <>
          <ReportSummarySection summary={summary} />
          <ReportBreakdownSection summary={summary} />
        </>
      ) : null}

      <Text style={styles.historyHeading}>Transactions</Text>
    </View>
  );

  const listEmpty = (
    <View style={styles.emptyState}>
      {isTransactionsLoading ? (
        <ActivityIndicator color={colors.accent} />
      ) : null}
      {isTransactionsError ? (
        <Text style={styles.errorText}>
          {transactionsError instanceof Error
            ? transactionsError.message
            : 'Unable to load transactions'}
        </Text>
      ) : null}
      {!isTransactionsLoading && !isTransactionsError ? (
        <>
          <Text style={styles.emptyTitle}>No transactions in this period</Text>
          <Text style={styles.emptyBody}>
            Try another month or date range, or add a new transaction.
          </Text>
        </>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.scrollArea}>
        <FlatList
          data={isTransactionsLoading || isTransactionsError ? [] : items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.itemWrap}>
              <TransactionListItem
                transaction={item}
                onPress={openTransaction}
              />
            </View>
          )}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.footerLoading}>
                <ActivityIndicator color={colors.accent} />
              </View>
            ) : undefined
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[colors.accent]}
              tintColor={colors.accent}
            />
          }
        />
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
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  headerBlock: {
    gap: 14,
    marginBottom: 12,
  },
  historyHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: 4,
  },
  itemWrap: {
    marginBottom: 8,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  centeredState: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  emptyState: {
    paddingVertical: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
  },
  footerLoading: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});

import { BottomNavBar } from '@/features/home/components/BottomNavBar';
import { SideMenuDrawer } from '@/features/home/components/SideMenuDrawer';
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
import type { AppStackParamList } from '@/navigation/types';
import type { TransactionDto } from '@/types/api.types';
import {
    getLocalDayEnd,
    getLocalDayStart,
    getLocalMonthEnd,
    getLocalMonthStart,
    shiftLocalMonth,
} from '@/utils/date.util';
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

type Navigation = NativeStackNavigationProp<AppStackParamList>;

const PAGE_LIMIT = 20;

function startOfLocalMonth(reference = new Date()): Date {
  return new Date(reference.getFullYear(), reference.getMonth(), 1);
}

export function ReportsScreen() {
  const navigation = useNavigation<Navigation>();
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<ReportFilterMode>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(() =>
    startOfLocalMonth(),
  );
  const [draftStartDate, setDraftStartDate] = useState(() =>
    startOfLocalMonth(),
  );
  const [draftEndDate, setDraftEndDate] = useState(() => new Date());
  const [appliedCustomRange, setAppliedCustomRange] = useState(() => ({
    startDate: getLocalMonthStart(),
    endDate: getLocalMonthEnd(),
  }));

  const appliedRange = useMemo(() => {
    if (filterMode === 'monthly') {
      return {
        startDate: getLocalMonthStart(selectedMonth),
        endDate: getLocalMonthEnd(selectedMonth),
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

  const openMenu = useCallback(() => {
    setMenuOpen(true);
  }, []);

  const handleFilterModeChange = useCallback((mode: ReportFilterMode) => {
    setFilterMode(mode);
  }, []);

  const handleApplyCustomRange = useCallback(() => {
    setAppliedCustomRange({
      startDate: getLocalDayStart(draftStartDate),
      endDate: getLocalDayEnd(draftEndDate),
    });
  }, [draftEndDate, draftStartDate]);

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      void fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const listHeader = (
    <View style={styles.headerBlock}>
      <ReportFilterBar mode={filterMode} onChange={handleFilterModeChange} />

      {filterMode === 'monthly' ? (
        <MonthSelector
          selectedMonth={selectedMonth}
          onPrevious={() =>
            setSelectedMonth((current) => shiftLocalMonth(current, -1))
          }
          onNext={() =>
            setSelectedMonth((current) => shiftLocalMonth(current, 1))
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
          <ActivityIndicator color="#2563eb" />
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
        <ActivityIndicator color="#2563eb" />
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
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <View style={styles.scrollArea}>
        <FlatList
          data={isTransactionsLoading || isTransactionsError ? [] : items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.itemWrap}>
              <TransactionListItem transaction={item} />
            </View>
          )}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={listEmpty}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View style={styles.footerLoading}>
                <ActivityIndicator color="#2563eb" />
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
              colors={['#2563eb']}
              tintColor="#2563eb"
            />
          }
        />
      </View>

      <BottomNavBar
        activeTab="reports"
        onMenuPress={openMenu}
        onAddPress={() => navigation.navigate('AddTransaction')}
        onReportsPress={() => undefined}
        onCategoriesPress={() => navigation.navigate('Categories')}
        onHomePress={() => navigation.navigate('Home')}
      />
      <SideMenuDrawer visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
    color: '#0f172a',
    marginTop: 4,
  },
  itemWrap: {
    marginBottom: 10,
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
    color: '#0f172a',
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
  },
  footerLoading: {
    paddingVertical: 16,
    alignItems: 'center',
  },
});

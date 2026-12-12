import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNavBar } from '@/features/home/components/BottomNavBar';
import { SideMenuDrawer } from '@/features/home/components/SideMenuDrawer';
import { SummaryCard } from '@/features/home/components/SummaryCard';
import { TransactionListItem } from '@/features/transaction/components/TransactionListItem';
import {
  useTransactions,
  useTransactionSummary,
} from '@/features/transaction/hooks/useTransactions';
import type { AppStackParamList } from '@/navigation/types';
import { getLocalMonthEnd, getLocalMonthStart } from '@/utils/date.util';
import { formatEuroAmount } from '@/utils/money.util';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const [menuOpen, setMenuOpen] = useState(false);

  const monthParams = useMemo(
    () => ({
      startDate: getLocalMonthStart(),
      endDate: getLocalMonthEnd(),
    }),
    [],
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

  const incomeAmount = summary
    ? formatEuroAmount(summary.totalIncome)
    : '€0.00';
  const expenseAmount = summary
    ? formatEuroAmount(summary.totalExpense)
    : '€0.00';

  const items = transactionsData?.items ?? [];
  const isRefreshing =
    (isSummaryFetching || isTransactionsFetching) &&
    !isSummaryLoading &&
    !isTransactionsLoading;

  const onRefresh = useCallback(() => {
    void Promise.all([refetchSummary(), refetchTransactions()]);
  }, [refetchSummary, refetchTransactions]);

  const openMenu = useCallback(() => {
    setMenuOpen(true);
  }, []);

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
              colors={['#2563eb']}
              tintColor="#2563eb"
            />
          }
        >
          <View style={styles.headerBlock}>
            {isSummaryLoading ? (
              <View style={styles.summaryLoading}>
                <ActivityIndicator color="#2563eb" />
              </View>
            ) : null}
            {isSummaryError ? (
              <Text style={styles.errorText}>
                Unable to load monthly summary
              </Text>
            ) : null}

            <View style={styles.cardsRow}>
              <SummaryCard
                title="Income"
                amount={incomeAmount}
                subtitle="This Month"
                icon="trending-up"
                backgroundColor="#ecfdf5"
                iconColor="#059669"
              />
              <SummaryCard
                title="Expense"
                amount={expenseAmount}
                subtitle="This Month"
                icon="trending-down"
                backgroundColor="#fff1f2"
                iconColor="#e11d48"
              />
            </View>
          </View>

          {isTransactionsLoading ? (
            <View style={styles.emptyState}>
              <ActivityIndicator color="#2563eb" />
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
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No transactions this month</Text>
              <Text style={styles.emptyBody}>
                Use the Add button below to create your first transaction.
              </Text>
            </View>
          ) : null}

          {!isTransactionsLoading && !isTransactionsError
            ? items.map((item, index) => (
                <View
                  key={item.id}
                  style={index > 0 ? styles.itemSpacing : undefined}
                >
                  <TransactionListItem transaction={item} />
                </View>
              ))
            : null}
        </ScrollView>
      </View>

      <BottomNavBar
        activeTab="home"
        onMenuPress={openMenu}
        onAddPress={() => navigation.navigate('AddTransaction')}
        onReportsPress={() => navigation.navigate('Reports')}
        onCategoriesPress={() => navigation.navigate('Categories')}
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
    flexGrow: 1,
  },
  headerBlock: {
    gap: 16,
    marginBottom: 12,
  },
  summaryLoading: {
    alignItems: 'flex-start',
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 14,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  itemSpacing: {
    marginTop: 10,
  },
  emptyState: {
    paddingVertical: 32,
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
});

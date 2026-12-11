import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNavBar } from '@/features/home/components/BottomNavBar';
import { SideMenuDrawer } from '@/features/home/components/SideMenuDrawer';
import { SummaryCard } from '@/features/home/components/SummaryCard';
import { useTransactionSummary } from '@/features/transaction/hooks/useTransactions';
import type { AppStackParamList } from '@/navigation/types';
import { getLocalMonthEnd, getLocalMonthStart } from '@/utils/date.util';
import { formatEuroAmount } from '@/utils/money.util';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

export function HomeScreen() {
  const navigation = useNavigation<Navigation>();
  const [menuOpen, setMenuOpen] = useState(false);

  const summaryParams = useMemo(
    () => ({
      startDate: getLocalMonthStart(),
      endDate: getLocalMonthEnd(),
    }),
    [],
  );

  const { data, isLoading, isError } = useTransactionSummary(summaryParams);

  const incomeAmount = data ? formatEuroAmount(data.totalIncome) : '€0.00';
  const expenseAmount = data ? formatEuroAmount(data.totalExpense) : '€0.00';

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.content}>
        <Text style={styles.heading}>This Month</Text>
        {isLoading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color="#2563eb" />
          </View>
        ) : null}
        {isError ? (
          <Text style={styles.errorText}>Unable to load monthly summary</Text>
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
        {data ? (
          <Text style={styles.savings}>
            Monthly savings:{' '}
            <Text style={styles.savingsValue}>
              {formatEuroAmount(data.monthlySavings)}
            </Text>
          </Text>
        ) : null}
      </View>
      <BottomNavBar
        activeTab="home"
        onMenuPress={() => setMenuOpen(true)}
        onAddPress={() => navigation.navigate('AddTransaction')}
        onHistoryPress={() => navigation.navigate('History')}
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    gap: 16,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f172a',
  },
  loadingRow: {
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
  savings: {
    fontSize: 14,
    color: '#64748b',
  },
  savingsValue: {
    color: '#0f172a',
    fontWeight: '700',
  },
});

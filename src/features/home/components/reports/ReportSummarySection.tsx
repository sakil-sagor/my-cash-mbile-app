import { StyleSheet, View } from 'react-native';
import { SummaryCard } from '@/features/home/components/SummaryCard';
import type { TransactionSummaryDto } from '@/types/api.types';
import { formatCentsAsEuro, formatEuroAmount } from '@/utils/money.util';
import { LoanSummaryCard } from './LoanSummaryCard';

interface ReportSummarySectionProps {
  summary: TransactionSummaryDto;
}

export function ReportSummarySection({ summary }: ReportSummarySectionProps) {
  const loanNetCents = summary.borrowCents - summary.lentCents;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <SummaryCard
          title="Total Income"
          amount={formatEuroAmount(summary.totalIncome)}
          subtitle="Selected period"
          icon="trending-up"
          backgroundColor="#ecfdf5"
          iconColor="#059669"
        />
        <SummaryCard
          title="Total Expense"
          amount={formatEuroAmount(summary.totalExpense)}
          subtitle="Selected period"
          icon="trending-down"
          backgroundColor="#fff1f2"
          iconColor="#e11d48"
        />
      </View>
      <View style={styles.row}>
        <LoanSummaryCard
          borrowedAmount={formatEuroAmount(summary.borrow)}
          lentAmount={formatEuroAmount(summary.lent)}
          netAmount={formatCentsAsEuro(loanNetCents)}
        />
        <SummaryCard
          title="Total Balance"
          amount={formatEuroAmount(summary.totalBalance)}
          subtitle="Income + Borrowed − Expense − Lent"
          icon="activity"
          backgroundColor="#eff6ff"
          iconColor="#2563eb"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
});

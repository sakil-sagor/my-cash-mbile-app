import { StyleSheet, View } from 'react-native';
import { SummaryCard } from '@/features/home/components/SummaryCard';
import { colors } from '@/constants/theme';
import type { TransactionSummaryDto } from '@/types/api.types';
import { useFormatMoney } from '@/utils/money.util';
import { LoanSummaryCard } from './LoanSummaryCard';

interface ReportSummarySectionProps {
  summary: TransactionSummaryDto;
}

export function ReportSummarySection({ summary }: ReportSummarySectionProps) {
  const { formatAmount, formatCents } = useFormatMoney();
  const loanNetCents = summary.borrowCents - summary.lentCents;

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <SummaryCard
          title="Total Income"
          amount={formatAmount(summary.totalIncome)}
          subtitle="Selected period"
          icon="trending-up"
          backgroundColor={colors.incomeSoft}
          iconColor={colors.income}
        />
        <SummaryCard
          title="Total Expense"
          amount={formatAmount(summary.totalExpense)}
          subtitle="Selected period"
          icon="trending-down"
          backgroundColor={colors.expenseSoft}
          iconColor={colors.expense}
        />
      </View>
      <View style={styles.row}>
        <LoanSummaryCard
          borrowedAmount={formatAmount(summary.borrow)}
          lentAmount={formatAmount(summary.lent)}
          netAmount={formatCents(loanNetCents)}
        />
        <SummaryCard
          title="Total Balance"
          amount={formatAmount(summary.totalBalance)}
          subtitle="Income + Borrowed − Expense − Lent"
          icon="activity"
          backgroundColor={colors.accentSoft}
          iconColor={colors.accent}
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

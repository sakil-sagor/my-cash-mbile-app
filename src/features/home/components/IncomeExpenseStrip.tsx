import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '@/constants/theme';

interface IncomeExpenseStripProps {
  incomeAmount: string;
  expenseAmount: string;
}

export function IncomeExpenseStrip({
  incomeAmount,
  expenseAmount,
}: IncomeExpenseStripProps) {
  return (
    <View style={styles.strip}>
      <View style={styles.column}>
        <View style={styles.metaRow}>
          <View style={[styles.iconWrap, styles.incomeIcon]}>
            <Feather name="trending-up" size={14} color={colors.income} />
          </View>
          <Text style={styles.label}>Income</Text>
        </View>
        <Text style={[styles.amount, styles.incomeAmount]} numberOfLines={1}>
          {incomeAmount}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.column}>
        <View style={styles.metaRow}>
          <View style={[styles.iconWrap, styles.expenseIcon]}>
            <Feather name="trending-down" size={14} color={colors.expense} />
          </View>
          <Text style={styles.label}>Expense</Text>
        </View>
        <Text style={[styles.amount, styles.expenseAmount]} numberOfLines={1}>
          {expenseAmount}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
  },
  column: {
    flex: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconWrap: {
    width: 24,
    height: 24,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incomeIcon: {
    backgroundColor: colors.incomeSoft,
  },
  expenseIcon: {
    backgroundColor: colors.expenseSoft,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 18,
    fontWeight: '700',
  },
  incomeAmount: {
    color: colors.income,
  },
  expenseAmount: {
    color: colors.expense,
  },
  divider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    alignSelf: 'stretch',
  },
});

import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import { getTransactionTypeOption } from '@/features/transaction/constants/transaction-types';
import type { TransactionSummaryDto, TransactionType } from '@/types/api.types';
import { useFormatMoney } from '@/utils/money.util';

interface BreakdownItem {
  type: TransactionType;
  amount: string;
  count: number;
}

interface ReportBreakdownSectionProps {
  summary: TransactionSummaryDto;
}

export function ReportBreakdownSection({
  summary,
}: ReportBreakdownSectionProps) {
  const { formatAmount } = useFormatMoney();

  const items: BreakdownItem[] = [
    {
      type: 'INCOME',
      amount: summary.totalIncome,
      count: summary.incomeCount,
    },
    {
      type: 'EXPENSE',
      amount: summary.totalExpense,
      count: summary.expenseCount,
    },
    {
      type: 'BORROW',
      amount: summary.borrow,
      count: summary.borrowCount,
    },
    {
      type: 'LENT',
      amount: summary.lent,
      count: summary.lentCount,
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Breakdown</Text>
      <View style={styles.list}>
        {items.map((item) => {
          const option = getTransactionTypeOption(item.type);
          const countLabel =
            item.count === 1 ? '1 transaction' : `${item.count} transactions`;

          return (
            <View
              key={item.type}
              style={[
                styles.row,
                {
                  backgroundColor: option.backgroundColor,
                  borderColor: option.borderColor,
                },
              ]}
            >
              <View
                style={[
                  styles.iconWrap,
                  {
                    borderColor: option.borderColor,
                    backgroundColor: colors.surface,
                  },
                ]}
              >
                <Feather
                  name={option.icon}
                  size={16}
                  color={option.iconColor}
                />
              </View>
              <View style={styles.meta}>
                <Text style={styles.label}>{option.label}</Text>
                <Text style={styles.count}>{countLabel}</Text>
              </View>
              <Text style={[styles.amount, { color: option.iconColor }]}>
                {formatAmount(item.amount)}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  heading: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  count: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});

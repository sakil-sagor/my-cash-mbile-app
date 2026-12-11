import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import {
  CATEGORY_ICON_OPTIONS,
  type CategoryIconName,
} from '@/features/category/constants/default-icons';
import type { TransactionDto } from '@/types/api.types';
import { formatDisplayDate } from '@/utils/date.util';
import { formatEuroAmount } from '@/utils/money.util';
import { getTransactionTypeOption } from '../constants/transaction-types';

function resolveIcon(icon: string): CategoryIconName {
  if ((CATEGORY_ICON_OPTIONS as string[]).includes(icon)) {
    return icon as CategoryIconName;
  }
  return 'tag';
}

interface TransactionListItemProps {
  transaction: TransactionDto;
}

export function TransactionListItem({ transaction }: TransactionListItemProps) {
  const typeOption = getTransactionTypeOption(transaction.type);
  const isOutflow =
    transaction.type === 'EXPENSE' || transaction.type === 'LENT';

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.iconWrap,
          {
            backgroundColor: typeOption.backgroundColor,
            borderColor: typeOption.borderColor,
          },
        ]}
      >
        <Feather
          name={resolveIcon(transaction.category.icon)}
          size={18}
          color={typeOption.iconColor}
        />
      </View>

      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1}>
          {transaction.category.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {typeOption.label}
          {transaction.personName ? ` · ${transaction.personName}` : ''}
          {` · ${formatDisplayDate(transaction.date)}`}
        </Text>
        {transaction.note ? (
          <Text style={styles.note} numberOfLines={1}>
            {transaction.note}
          </Text>
        ) : null}
      </View>

      <Text
        style={[
          styles.amount,
          { color: isOutflow ? '#e11d48' : '#059669' },
        ]}
      >
        {isOutflow ? '-' : '+'}
        {formatEuroAmount(transaction.amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
  },
  note: {
    fontSize: 12,
    color: '#94a3b8',
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});

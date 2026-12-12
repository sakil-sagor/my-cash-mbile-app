import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { TransactionDto } from '@/types/api.types';
import { formatDisplayDate } from '@/utils/date.util';
import { useFormatMoney } from '@/utils/money.util';
import { getTransactionTypeOption } from '../constants/transaction-types';

interface TransactionListItemProps {
  transaction: TransactionDto;
}

function getTransactionTitle(transaction: TransactionDto): string {
  const personName = transaction.personName?.trim();
  if (personName) {
    return personName;
  }

  const note = transaction.note?.trim();
  if (note) {
    return note;
  }

  return transaction.category.name;
}

export function TransactionListItem({ transaction }: TransactionListItemProps) {
  const { formatAmount } = useFormatMoney();
  const typeOption = getTransactionTypeOption(transaction.type);
  const isOutflow =
    transaction.type === 'EXPENSE' || transaction.type === 'LENT';
  const title = getTransactionTitle(transaction);
  const showCategoryInSubtitle = title !== transaction.category.name;

  const subtitleParts = [
    ...(showCategoryInSubtitle ? [transaction.category.name] : []),
    typeOption.label,
    formatDisplayDate(transaction.date),
  ];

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
          name={typeOption.icon}
          size={18}
          color={typeOption.iconColor}
        />
      </View>

      <View style={styles.meta}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitleParts.join(' · ')}
        </Text>
      </View>

      <Text
        style={[
          styles.amount,
          { color: isOutflow ? '#e11d48' : '#059669' },
        ]}
      >
        {isOutflow ? '-' : '+'}
        {formatAmount(transaction.amount)}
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
  amount: {
    fontSize: 15,
    fontWeight: '700',
  },
});

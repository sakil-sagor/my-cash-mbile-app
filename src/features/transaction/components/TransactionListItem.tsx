import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { TransactionDto } from '@/types/api.types';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { formatDisplayDate } from '@/utils/date.util';
import { useFormatMoney } from '@/utils/money.util';
import { getTransactionTypeOption } from '../constants/transaction-types';

interface TransactionListItemProps {
  transaction: TransactionDto;
  onPress?: (transaction: TransactionDto) => void;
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

export function TransactionListItem({
  transaction,
  onPress,
}: TransactionListItemProps) {
  const { formatAmount } = useFormatMoney();
  const typeOption = getTransactionTypeOption(transaction.type);
  const isOutflow =
    transaction.type === 'EXPENSE' || transaction.type === 'LENT';
  const title = getTransactionTitle(transaction);
  const showCategoryInSubtitle = title !== transaction.category.name;

  const subtitleParts = [
    ...(showCategoryInSubtitle ? [transaction.category.name] : []),
    typeOption.label,
  ];

  const content = (
    <>
      <View
        style={[
          styles.iconWrap,
          { backgroundColor: typeOption.backgroundColor },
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
        <View style={styles.subtitleRow}>
          {subtitleParts.length > 0 ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {subtitleParts.join(' · ')}
            </Text>
          ) : null}
          <Text style={styles.date}>{formatDisplayDate(transaction.date)}</Text>
        </View>
      </View>

      <Text
        style={[
          styles.amount,
          { color: isOutflow ? colors.expense : colors.income },
        ]}
      >
        {isOutflow ? '−' : '+'}
        {formatAmount(transaction.amount)}
      </Text>
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${typeOption.label}`}
      onPress={() => onPress(transaction)}
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    minHeight: 64,
  },
  pressed: {
    opacity: 0.85,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  title: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'nowrap',
  },
  subtitle: {
    flexShrink: 1,
    fontSize: 12,
    color: colors.textSecondary,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
    flexShrink: 0,
  },
  amount: {
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    marginLeft: spacing.sm,
  },
});

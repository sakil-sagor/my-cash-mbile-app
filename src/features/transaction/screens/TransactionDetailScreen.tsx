import { Button } from '@/components/ui/Button';
import { colors, radii, spacing, typography } from '@/constants/theme';
import type { AppStackParamList } from '@/navigation/types';
import { formatDisplayDate } from '@/utils/date.util';
import { parseApiError } from '@/utils/error.util';
import { useFormatMoney } from '@/utils/money.util';
import { Feather } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DeleteTransactionDialog } from '../components/DeleteTransactionDialog';
import { getTransactionTypeOption } from '../constants/transaction-types';
import {
  useDeleteTransaction,
  useTransaction,
} from '../hooks/useTransactions';
import { useAuth } from '@/hooks/useAuth';

type DetailRoute = RouteProp<AppStackParamList, 'TransactionDetail'>;
type DetailNavigation = NativeStackNavigationProp<
  AppStackParamList,
  'TransactionDetail'
>;

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export function TransactionDetailScreen() {
  const navigation = useNavigation<DetailNavigation>();
  const route = useRoute<DetailRoute>();
  const { transactionId } = route.params;
  const { formatAmount } = useFormatMoney();
  const transactionQuery = useTransaction(transactionId);
  const deleteMutation = useDeleteTransaction();
  const { migrationInProgress } = useAuth();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const transaction = transactionQuery.data;
  const typeOption = transaction
    ? getTransactionTypeOption(transaction.type)
    : null;
  const isOutflow =
    transaction?.type === 'EXPENSE' || transaction?.type === 'LENT';

  async function handleDeleteConfirm() {
    if (!transaction || migrationInProgress) {
      return;
    }

    setDeleteError(null);

    try {
      const deletedId = transaction.id;
      await deleteMutation.mutateAsync(deletedId);
      setDeleteOpen(false);
      navigation.goBack();
    } catch (error) {
      setDeleteError(parseApiError(error));
    }
  }

  if (transactionQuery.isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  if (transactionQuery.isError || !transaction || !typeOption) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            {transactionQuery.error instanceof Error
              ? transactionQuery.error.message
              : 'Unable to load this transaction'}
          </Text>
          <Button
            title="Go back"
            variant="secondary"
            onPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  const note = transaction.note?.trim();
  const personName = transaction.personName?.trim();

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: typeOption.backgroundColor },
            ]}
          >
            <Feather
              name={typeOption.icon}
              size={22}
              color={typeOption.iconColor}
            />
          </View>
          <Text style={styles.typeLabel}>{typeOption.label}</Text>
          <Text
            style={[
              styles.amount,
              { color: isOutflow ? colors.expense : colors.income },
            ]}
          >
            {isOutflow ? '−' : '+'}
            {formatAmount(transaction.amount)}
          </Text>
        </View>

        <View style={styles.card}>
          <DetailRow label="Category" value={transaction.category.name} />
          <View style={styles.divider} />
          <DetailRow
            label="Date"
            value={formatDisplayDate(transaction.date)}
          />
          {personName ? (
            <>
              <View style={styles.divider} />
              <DetailRow label="Person" value={personName} />
            </>
          ) : null}
          <View style={styles.divider} />
          <DetailRow label="Note" value={note && note.length > 0 ? note : '—'} />
        </View>

        <View style={styles.actions}>
          <Button
            title="Edit"
            disabled={migrationInProgress}
            onPress={() =>
              navigation.navigate('EditTransaction', { transactionId })
            }
          />
          <Button
            title="Delete"
            variant="danger"
            disabled={migrationInProgress}
            onPress={() => {
              setDeleteError(null);
              setDeleteOpen(true);
            }}
          />
        </View>
      </ScrollView>

      <DeleteTransactionDialog
        visible={deleteOpen}
        transaction={transaction}
        loading={deleteMutation.isPending}
        errorMessage={deleteError}
        onCancel={() => {
          setDeleteOpen(false);
          setDeleteError(null);
        }}
        onConfirm={() => {
          void handleDeleteConfirm();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  content: {
    paddingHorizontal: spacing.xxl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typeLabel: {
    ...typography.label,
    color: colors.textSecondary,
  },
  amount: {
    ...typography.hero,
    fontVariant: ['tabular-nums'],
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  detailRow: {
    paddingVertical: spacing.md + 2,
    gap: spacing.xs,
  },
  detailLabel: {
    ...typography.label,
    color: colors.textSecondary,
  },
  detailValue: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  actions: {
    gap: spacing.md,
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
  },
});

import { Button } from '@/components/ui/Button';
import { colors, radii, spacing } from '@/constants/theme';
import { useCategories } from '@/features/category/hooks/useCategories';
import type { AppStackParamList } from '@/navigation/types';
import type { TransactionDto, TransactionType } from '@/types/api.types';
import { getMadridTodayDate, toDateOnlyIso } from '@/utils/date.util';
import { parseApiError } from '@/utils/error.util';
import { Feather } from '@expo/vector-icons';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TransactionForm } from '../components/TransactionForm';
import { TRANSACTION_TYPE_OPTIONS } from '../constants/transaction-types';
import {
  useTransaction,
  useUpdateTransaction,
} from '../hooks/useTransactions';
import type { CreateTransactionFormValues } from '../types/transaction.schemas';
import { useAuth } from '@/hooks/useAuth';

type EditRoute = RouteProp<AppStackParamList, 'EditTransaction'>;
type EditNavigation = NativeStackNavigationProp<
  AppStackParamList,
  'EditTransaction'
>;

function toFormValues(transaction: TransactionDto): CreateTransactionFormValues {
  return {
    type: transaction.type,
    amount: transaction.amount,
    categoryId: transaction.categoryId,
    personName: transaction.personName ?? '',
    date: getMadridTodayDate(new Date(transaction.date)),
    note: transaction.note ?? '',
  };
}

export function EditTransactionScreen() {
  const navigation = useNavigation<EditNavigation>();
  const route = useRoute<EditRoute>();
  const { transactionId } = route.params;
  const transactionQuery = useTransaction(transactionId);
  const updateMutation = useUpdateTransaction();
  const { migrationInProgress } = useAuth();
  const transaction = transactionQuery.data;
  const [selectedType, setSelectedType] = useState<TransactionType | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (transaction) {
      setSelectedType(transaction.type);
    }
  }, [transaction]);

  const categoriesQuery = useCategories(selectedType ?? undefined);
  const initialValues = useMemo(
    () => (transaction ? toFormValues(transaction) : undefined),
    [transaction],
  );

  async function handleSubmit(values: CreateTransactionFormValues) {
    if (updateMutation.isPending || migrationInProgress) {
      return;
    }

    setErrorMessage(null);

    try {
      await updateMutation.mutateAsync({
        id: transactionId,
        input: {
          type: values.type,
          amount: values.amount,
          categoryId: values.categoryId,
          personName:
            values.type === 'BORROW' || values.type === 'LENT'
              ? values.personName?.trim() || null
              : null,
          date: toDateOnlyIso(values.date),
          note: values.note?.trim() ? values.note.trim() : null,
        },
      });
      navigation.goBack();
    } catch (error) {
      setErrorMessage(parseApiError(error));
    }
  }

  if (transactionQuery.isLoading || !transaction || selectedType === null) {
    return (
      <SafeAreaView style={styles.safe} edges={['left', 'right']}>
        <View style={styles.centered}>
          {transactionQuery.isError ? (
            <>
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
            </>
          ) : (
            <ActivityIndicator size="large" color={colors.accent} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.container}>
        <Text style={styles.sectionLabel}>Type</Text>
        <View style={styles.typeRow}>
          {TRANSACTION_TYPE_OPTIONS.map((option) => {
            const selected = option.value === selectedType;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setErrorMessage(null);
                  setSelectedType(option.value);
                }}
                style={[
                  styles.typeChip,
                  {
                    backgroundColor: option.backgroundColor,
                    borderColor: selected ? option.iconColor : option.borderColor,
                  },
                ]}
              >
                <Feather
                  name={option.icon}
                  size={14}
                  color={option.iconColor}
                />
                <Text style={[styles.typeChipText, { color: option.iconColor }]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <TransactionForm
          type={selectedType}
          categories={categoriesQuery.data ?? []}
          categoriesLoading={categoriesQuery.isLoading}
          loading={updateMutation.isPending}
          errorMessage={errorMessage}
          initialValues={initialValues}
          submitLabel="Save changes"
          onSubmit={handleSubmit}
          onCancel={() => navigation.goBack()}
          onManageCategories={() =>
            navigation.navigate('Tabs', { screen: 'Categories' })
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: spacing.md,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.lg,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: radii.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typeChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
  },
});

import { useCategories } from '@/features/category/hooks/useCategories';
import { colors } from '@/constants/theme';
import type { AppTabParamList } from '@/navigation/types';
import type { TransactionType } from '@/types/api.types';
import { toDateOnlyIso } from '@/utils/date.util';
import { parseApiError } from '@/utils/error.util';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TransactionForm } from '../components/TransactionForm';
import { TransactionTypePicker } from '../components/TransactionTypePicker';
import { useCreateTransaction } from '../hooks/useTransactions';
import { useAuth } from '@/hooks/useAuth';
import type { CreateTransactionFormValues } from '../types/transaction.schemas';

type Navigation = BottomTabNavigationProp<AppTabParamList>;

export function AddTransactionScreen() {
  const navigation = useNavigation<Navigation>();
  const [selectedType, setSelectedType] = useState<TransactionType | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const categoriesQuery = useCategories(selectedType ?? undefined);
  const createMutation = useCreateTransaction();
  const { migrationInProgress } = useAuth();

  async function handleSubmit(values: CreateTransactionFormValues) {
    if (createMutation.isPending || migrationInProgress) {
      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      await createMutation.mutateAsync({
        type: values.type,
        amount: values.amount,
        categoryId: values.categoryId,
        personName:
          values.type === 'BORROW' || values.type === 'LENT'
            ? values.personName?.trim() || null
            : null,
        date: toDateOnlyIso(values.date),
        note: values.note?.trim() ? values.note.trim() : null,
      });

      setSuccessMessage('Transaction saved');
      setSelectedType(null);
      navigation.navigate('Home');
    } catch (error) {
      setErrorMessage(parseApiError(error));
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.container}>
        {successMessage ? (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        {selectedType === null ? (
          <>
            <Text style={styles.title}>Add Transaction</Text>
            <Text style={styles.subtitle}>
              Choose a type to continue. Borrow and Lent stay separate from
              income and expense.
            </Text>
            <TransactionTypePicker onSelect={setSelectedType} />
          </>
        ) : (
          <TransactionForm
            type={selectedType}
            categories={categoriesQuery.data ?? []}
            categoriesLoading={categoriesQuery.isLoading}
            loading={createMutation.isPending}
            errorMessage={errorMessage}
            onSubmit={handleSubmit}
            onCancel={() => {
              setErrorMessage(null);
              setSelectedType(null);
            }}
            onManageCategories={() => navigation.navigate('Categories')}
          />
        )}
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
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 20,
  },
  successBanner: {
    backgroundColor: colors.incomeSoft,
    borderWidth: 1,
    borderColor: '#A8DFC4',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  successText: {
    color: colors.income,
    fontSize: 14,
    fontWeight: '600',
  },
});

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCategories } from '@/features/category/hooks/useCategories';
import type { AppStackParamList } from '@/navigation/types';
import type { TransactionType } from '@/types/api.types';
import { parseApiError } from '@/utils/error.util';
import { toDateOnlyIso } from '@/utils/date.util';
import { TransactionForm } from '../components/TransactionForm';
import { TransactionTypePicker } from '../components/TransactionTypePicker';
import { useCreateTransaction } from '../hooks/useTransactions';
import type { CreateTransactionFormValues } from '../types/transaction.schemas';

type Navigation = NativeStackNavigationProp<AppStackParamList>;

export function AddTransactionScreen() {
  const navigation = useNavigation<Navigation>();
  const [selectedType, setSelectedType] = useState<TransactionType | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const categoriesQuery = useCategories(selectedType ?? undefined);
  const createMutation = useCreateTransaction();

  async function handleSubmit(values: CreateTransactionFormValues) {
    if (createMutation.isPending) {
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
      navigation.goBack();
    } catch (error) {
      setErrorMessage(parseApiError(error));
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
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
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#64748b',
    lineHeight: 22,
    marginBottom: 20,
  },
  successBanner: {
    backgroundColor: '#ecfdf5',
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  successText: {
    color: '#047857',
    fontSize: 14,
    fontWeight: '600',
  },
});

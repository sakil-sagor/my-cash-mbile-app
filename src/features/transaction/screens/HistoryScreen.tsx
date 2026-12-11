import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TransactionListItem } from '../components/TransactionListItem';
import { useTransactions } from '../hooks/useTransactions';

export function HistoryScreen() {
  const { data, isLoading, isFetching, refetch, isError, error } =
    useTransactions({ page: 1, limit: 50 });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
        <View style={styles.centered}>
          <ActivityIndicator color="#2563eb" />
        </View>
      </SafeAreaView>
    );
  }

  if (isError) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>
            {error instanceof Error
              ? error.message
              : 'Unable to load transactions'}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const items = data?.items ?? [];

  return (
    <SafeAreaView style={styles.safe} edges={['bottom', 'left', 'right']}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.list,
          items.length === 0 ? styles.emptyList : null,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshing={isFetching && !isLoading}
        onRefresh={() => {
          void refetch();
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptyBody}>
              Use the Add button on Home to create your first transaction.
            </Text>
          </View>
        }
        renderItem={({ item }) => <TransactionListItem transaction={item} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  list: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  separator: {
    height: 10,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 15,
    textAlign: 'center',
  },
  empty: {
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  emptyBody: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
});

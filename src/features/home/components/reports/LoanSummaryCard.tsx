import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/constants/theme';

interface LoanSummaryCardProps {
  borrowedAmount: string;
  lentAmount: string;
  netAmount: string;
}

export function LoanSummaryCard({
  borrowedAmount,
  lentAmount,
  netAmount,
}: LoanSummaryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Feather name="credit-card" size={18} color="#d97706" />
      </View>
      <Text style={styles.title}>Total Loan</Text>
      <Text style={styles.amount}>{netAmount}</Text>
      <Text style={styles.subtitle}>Net (Borrowed − Lent)</Text>
      <View style={styles.details}>
        <Text style={styles.detailLine}>Borrowed {borrowedAmount}</Text>
        <Text style={styles.detailLine}>Lent {lentAmount}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#fffbeb',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    backgroundColor: colors.surface,
  },
  title: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  amount: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  details: {
    marginTop: 4,
    gap: 2,
  },
  detailLine: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
  },
});

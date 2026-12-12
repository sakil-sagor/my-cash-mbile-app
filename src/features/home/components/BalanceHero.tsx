import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadows, spacing, typography } from '@/constants/theme';

interface BalanceHeroProps {
  amount: string;
  subtitle: string;
  isLoading?: boolean;
}

export function BalanceHero({
  amount,
  subtitle,
  isLoading = false,
}: BalanceHeroProps) {
  return (
    <View style={styles.hero}>
      <Text style={styles.label}>Total balance</Text>
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : (
        <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
          {amount}
        </Text>
      )}
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    ...shadows.soft,
  },
  label: {
    ...typography.label,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  amount: {
    ...typography.hero,
    color: colors.text,
    letterSpacing: -0.5,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
  },
  loading: {
    minHeight: 42,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
});

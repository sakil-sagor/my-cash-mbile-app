import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { colors } from '@/constants/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface SummaryCardProps {
  title: string;
  amount: string;
  subtitle: string;
  icon: FeatherIconName;
  backgroundColor: string;
  iconColor: string;
}

export function SummaryCard({
  title,
  amount,
  subtitle,
  icon,
  backgroundColor,
  iconColor,
}: SummaryCardProps) {
  return (
    <View style={[styles.card, { backgroundColor }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.surface }]}>
        <Feather name={icon} size={18} color={iconColor} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.amount}>{amount}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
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
});

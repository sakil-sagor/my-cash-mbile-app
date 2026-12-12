import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors } from '@/constants/theme';
import type { TransactionType } from '@/types/api.types';
import { TRANSACTION_TYPE_OPTIONS } from '../constants/transaction-types';

interface TransactionTypePickerProps {
  onSelect: (type: TransactionType) => void;
}

export function TransactionTypePicker({ onSelect }: TransactionTypePickerProps) {
  return (
    <View style={styles.grid}>
      {TRANSACTION_TYPE_OPTIONS.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="button"
          accessibilityLabel={option.label}
          onPress={() => onSelect(option.value)}
          style={({ pressed }) => [
            styles.card,
            {
              backgroundColor: option.backgroundColor,
              borderColor: option.borderColor,
            },
            pressed ? styles.pressed : null,
          ]}
        >
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: colors.surface,
                borderColor: option.borderColor,
              },
            ]}
          >
            <Feather name={option.icon} size={22} color={option.iconColor} />
          </View>
          <Text style={styles.label}>{option.label}</Text>
          <Text style={styles.description}>{option.description}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  card: {
    width: '47%',
    flexGrow: 1,
    minWidth: 140,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  pressed: {
    opacity: 0.85,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  description: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
});

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { formatMonthYear } from '@/utils/date.util';

interface MonthSelectorProps {
  selectedMonth: Date;
  onPrevious: () => void;
  onNext: () => void;
}

export function MonthSelector({
  selectedMonth,
  onPrevious,
  onNext,
}: MonthSelectorProps) {
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Previous month"
        onPress={onPrevious}
        style={styles.chevron}
      >
        <Feather name="chevron-left" size={22} color="#0f172a" />
      </Pressable>
      <Text style={styles.label}>{formatMonthYear(selectedMonth)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Next month"
        onPress={onNext}
        style={styles.chevron}
      >
        <Feather name="chevron-right" size={22} color="#0f172a" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  chevron: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
});

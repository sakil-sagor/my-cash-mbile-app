import { Pressable, StyleSheet, Text, View } from 'react-native';

export type ReportFilterMode = 'monthly' | 'custom';

interface ReportFilterBarProps {
  mode: ReportFilterMode;
  onChange: (mode: ReportFilterMode) => void;
}

const OPTIONS: { value: ReportFilterMode; label: string }[] = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'custom', label: 'Custom' },
];

export function ReportFilterBar({ mode, onChange }: ReportFilterBarProps) {
  return (
    <View style={styles.container}>
      {OPTIONS.map((option) => {
        const isActive = mode === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(option.value)}
            style={[styles.option, isActive ? styles.optionActive : null]}
          >
            <Text
              style={[styles.optionText, isActive ? styles.optionTextActive : null]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
  },
  optionActive: {
    backgroundColor: '#fff',
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 1,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  optionTextActive: {
    color: '#2563eb',
  },
});

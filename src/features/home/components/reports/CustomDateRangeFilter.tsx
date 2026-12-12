import { useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import { formatDisplayDate, toDateOnlyIso } from '@/utils/date.util';

const dateRangeSchema = z
  .object({
    startDate: z.date(),
    endDate: z.date(),
  })
  .refine((data) => data.startDate <= data.endDate, {
    message: 'Start date must be on or before end date',
    path: ['endDate'],
  });

type ActivePicker = 'start' | 'end' | null;

interface CustomDateRangeFilterProps {
  startDate: Date;
  endDate: Date;
  onStartDateChange: (date: Date) => void;
  onEndDateChange: (date: Date) => void;
  onApply: () => void;
}

export function CustomDateRangeFilter({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onApply,
}: CustomDateRangeFilterProps) {
  const [activePicker, setActivePicker] = useState<ActivePicker>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function handlePickerChange(
    which: 'start' | 'end',
    event: DateTimePickerEvent,
    dateValue?: Date,
  ): void {
    if (Platform.OS === 'android') {
      setActivePicker(null);
    }

    if (event.type === 'dismissed') {
      return;
    }

    if (!dateValue) {
      return;
    }

    if (which === 'start') {
      onStartDateChange(dateValue);
    } else {
      onEndDateChange(dateValue);
    }
    setErrorMessage(null);
  }

  function handleApply(): void {
    const result = dateRangeSchema.safeParse({ startDate, endDate });
    if (!result.success) {
      const message =
        result.error.issues[0]?.message ??
        'Start date must be on or before end date';
      setErrorMessage(message);
      return;
    }

    setErrorMessage(null);
    onApply();
  }

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <View style={styles.field}>
          <Text style={styles.label}>Start date</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActivePicker('start')}
            style={styles.selectButton}
          >
            <Text style={styles.selectText}>
              {formatDisplayDate(toDateOnlyIso(startDate))}
            </Text>
            <Feather name="calendar" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>End date</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => setActivePicker('end')}
            style={styles.selectButton}
          >
            <Text style={styles.selectText}>
              {formatDisplayDate(toDateOnlyIso(endDate))}
            </Text>
            <Feather name="calendar" size={16} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {activePicker ? (
        <DateTimePicker
          value={activePicker === 'start' ? startDate : endDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={(event, dateValue) =>
            handlePickerChange(activePicker, event, dateValue)
          }
        />
      ) : null}

      {Platform.OS === 'ios' && activePicker ? (
        <Button
          title="Done"
          variant="secondary"
          onPress={() => setActivePicker(null)}
        />
      ) : null}

      {errorMessage ? (
        <Text style={styles.errorText}>{errorMessage}</Text>
      ) : null}

      <Button title="Apply Filter" onPress={handleApply} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 14,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  field: {
    flex: 1,
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: colors.page,
  },
  selectText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  errorText: {
    fontSize: 13,
    color: colors.error,
  },
});

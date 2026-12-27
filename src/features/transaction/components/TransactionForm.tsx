import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { colors } from '@/constants/theme';
import type { CategoryDto, TransactionType } from '@/types/api.types';
import {
  formatDisplayDate,
  getMadridTodayDate,
  toDateOnlyIso,
} from '@/utils/date.util';
import { useFormatMoney } from '@/utils/money.util';
import {
  CATEGORY_ICON_OPTIONS,
  type CategoryIconName,
} from '@/features/category/constants/default-icons';
import {
  createTransactionSchema,
  type CreateTransactionFormValues,
} from '../types/transaction.schemas';
import { getTransactionTypeOption } from '../constants/transaction-types';

function resolveIcon(icon: string): CategoryIconName {
  if ((CATEGORY_ICON_OPTIONS as string[]).includes(icon)) {
    return icon as CategoryIconName;
  }
  return 'tag';
}

interface TransactionFormProps {
  type: TransactionType;
  categories: CategoryDto[];
  categoriesLoading: boolean;
  loading?: boolean;
  errorMessage?: string | null;
  initialValues?: CreateTransactionFormValues;
  submitLabel?: string;
  cancelLabel?: string;
  onSubmit: (values: CreateTransactionFormValues) => void;
  onCancel: () => void;
  onManageCategories: () => void;
}

export function TransactionForm({
  type,
  categories,
  categoriesLoading,
  loading = false,
  errorMessage,
  initialValues,
  submitLabel = 'Save Transaction',
  cancelLabel = 'Cancel',
  onSubmit,
  onCancel,
  onManageCategories,
}: TransactionFormProps) {
  const { currency } = useFormatMoney();
  const typeOption = getTransactionTypeOption(type);
  const requiresPerson = type === 'BORROW' || type === 'LENT';
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [categorySheetOpen, setCategorySheetOpen] = useState(false);
  const [fallbackDate] = useState(() => getMadridTodayDate());

  const defaultValues = useMemo<CreateTransactionFormValues>(() => {
    const keepOriginalCategory = initialValues?.type === type;

    return {
      type,
      amount: initialValues?.amount ?? '',
      categoryId:
        keepOriginalCategory && initialValues ? initialValues.categoryId : '',
      personName: initialValues?.personName ?? '',
      date: initialValues?.date ?? fallbackDate,
      note: initialValues?.note ?? '',
    };
  }, [fallbackDate, initialValues, type]);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateTransactionFormValues>({
    resolver: zodResolver(createTransactionSchema),
    defaultValues,
  });

  const selectedCategoryId = watch('categoryId');
  const selectedDate = watch('date');
  const selectedCategory =
    categories.find((category) => category.id === selectedCategoryId) ?? null;

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  function handleDateChange(
    event: DateTimePickerEvent,
    dateValue?: Date,
  ): void {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }

    if (event.type === 'dismissed') {
      return;
    }

    if (dateValue) {
      setValue('date', dateValue, { shouldValidate: true });
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          styles.typeBadge,
          {
            backgroundColor: typeOption.backgroundColor,
            borderColor: typeOption.borderColor,
          },
        ]}
      >
        <Feather name={typeOption.icon} size={18} color={typeOption.iconColor} />
        <Text style={[styles.typeBadgeText, { color: typeOption.iconColor }]}>
          {typeOption.label}
        </Text>
      </View>

      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{errorMessage}</Text>
        </View>
      ) : null}

      <Controller
        control={control}
        name="amount"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label={`Amount (${currency.symbol})`}
            placeholder="0.00"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            keyboardType="decimal-pad"
            error={errors.amount?.message}
          />
        )}
      />

      {requiresPerson ? (
        <Controller
          control={control}
          name="personName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Person Name"
              placeholder="Who is involved?"
              value={value ?? ''}
              onChangeText={onChange}
              onBlur={onBlur}
              autoCapitalize="words"
              error={errors.personName?.message}
            />
          )}
        />
      ) : null}

      <View style={styles.field}>
        <Text style={styles.label}>Category</Text>
        {categoriesLoading ? (
          <Text style={styles.helper}>Loading categories…</Text>
        ) : categories.length === 0 ? (
          <View style={styles.emptyCategory}>
            <Text style={styles.emptyCategoryTitle}>No categories yet</Text>
            <Text style={styles.emptyCategoryBody}>
              Create a {typeOption.label.toLowerCase()} category before adding
              this transaction.
            </Text>
            <Button
              title="Manage Categories"
              variant="secondary"
              onPress={onManageCategories}
            />
          </View>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => setCategorySheetOpen(true)}
              style={[
                styles.selectButton,
                errors.categoryId ? styles.selectError : null,
              ]}
            >
              <Text
                style={[
                  styles.selectText,
                  !selectedCategory ? styles.placeholder : null,
                ]}
              >
                {selectedCategory?.name ?? 'Select a category'}
              </Text>
              <Feather name="chevron-down" size={18} color={colors.textSecondary} />
            </Pressable>
            {errors.categoryId ? (
              <Text style={styles.fieldError}>{errors.categoryId.message}</Text>
            ) : null}
          </>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Date</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowDatePicker(true)}
          style={styles.selectButton}
        >
          <Text style={styles.selectText}>
            {formatDisplayDate(toDateOnlyIso(selectedDate))}
          </Text>
          <Feather name="calendar" size={18} color={colors.textSecondary} />
        </Pressable>
        {errors.date ? (
          <Text style={styles.fieldError}>{errors.date.message}</Text>
        ) : null}
      </View>

      {showDatePicker ? (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      ) : null}

      {Platform.OS === 'ios' && showDatePicker ? (
        <Button
          title="Done"
          variant="secondary"
          onPress={() => setShowDatePicker(false)}
        />
      ) : null}

      <Controller
        control={control}
        name="note"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Note (optional)"
            placeholder="Add a short note"
            value={value ?? ''}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            style={styles.noteInput}
            error={errors.note?.message}
          />
        )}
      />

      <View style={styles.actions}>
        <Button
          title={submitLabel}
          loading={loading}
          disabled={categories.length === 0 || loading}
          onPress={() => {
            void handleSubmit(onSubmit)();
          }}
        />
        <Button title={cancelLabel} variant="secondary" onPress={onCancel} />
      </View>

      <Modal
        visible={categorySheetOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCategorySheetOpen(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setCategorySheetOpen(false)}
        >
          <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
            <Text style={styles.sheetTitle}>Select category</Text>
            <ScrollView style={styles.sheetList}>
              {categories.map((category) => (
                <Pressable
                  key={category.id}
                  style={styles.sheetItem}
                  onPress={() => {
                    setValue('categoryId', category.id, {
                      shouldValidate: true,
                    });
                    setCategorySheetOpen(false);
                  }}
                >
                  <Feather
                    name={resolveIcon(category.icon)}
                    size={18}
                    color={colors.accent}
                  />
                  <Text style={styles.sheetItemText}>{category.name}</Text>
                  {selectedCategoryId === category.id ? (
                    <Feather name="check" size={18} color={colors.accent} />
                  ) : null}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 32,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  typeBadgeText: {
    fontSize: 14,
    fontWeight: '700',
  },
  errorBanner: {
    backgroundColor: colors.expenseSoft,
    borderWidth: 1,
    borderColor: '#F5C2CA',
    borderRadius: 12,
    padding: 12,
  },
  errorBannerText: {
    color: colors.error,
    fontSize: 14,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  helper: {
    color: colors.textSecondary,
    fontSize: 14,
  },
  selectButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectError: {
    borderColor: colors.error,
  },
  selectText: {
    fontSize: 16,
    color: colors.text,
  },
  placeholder: {
    color: colors.textMuted,
  },
  fieldError: {
    fontSize: 12,
    color: colors.error,
  },
  emptyCategory: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    padding: 16,
    gap: 10,
  },
  emptyCategoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  emptyCategoryBody: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  noteInput: {
    minHeight: 96,
  },
  actions: {
    gap: 10,
    marginTop: 8,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: colors.backdrop,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 28,
    maxHeight: '60%',
  },
  sheetTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 12,
  },
  sheetList: {
    maxHeight: 320,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.surfaceMuted,
  },
  sheetItemText: {
    flex: 1,
    fontSize: 16,
    color: colors.text,
  },
});

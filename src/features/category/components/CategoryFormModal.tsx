import { useEffect } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { CategoryDto, CategoryType } from '@/types/api.types';
import {
  createCategorySchema,
  editCategorySchema,
  type CreateCategoryFormValues,
  type EditCategoryFormValues,
} from '../types/category.schemas';
import {
  CATEGORY_ICON_OPTIONS,
  type CategoryIconName,
} from '../constants/default-icons';

const TYPE_OPTIONS: { value: CategoryType; label: string }[] = [
  { value: 'INCOME', label: 'Income' },
  { value: 'EXPENSE', label: 'Expense' },
  { value: 'BORROW', label: 'Borrow' },
  { value: 'LENT', label: 'Lent' },
];

interface CategoryFormModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  initialCategory?: CategoryDto | null;
  initialType?: CategoryType;
  loading?: boolean;
  errorMessage?: string | null;
  onClose: () => void;
  onSubmitCreate: (values: CreateCategoryFormValues) => void;
  onSubmitEdit: (values: EditCategoryFormValues) => void;
}

export function CategoryFormModal({
  visible,
  mode,
  initialCategory,
  initialType = 'EXPENSE',
  loading = false,
  errorMessage,
  onClose,
  onSubmitCreate,
  onSubmitEdit,
}: CategoryFormModalProps) {
  const insets = useSafeAreaInsets();

  const createForm = useForm<CreateCategoryFormValues>({
    resolver: zodResolver(createCategorySchema),
    defaultValues: {
      name: '',
      type: initialType,
      icon: 'tag',
    },
  });

  const editForm = useForm<EditCategoryFormValues>({
    resolver: zodResolver(editCategorySchema),
    defaultValues: {
      name: '',
      icon: 'tag',
    },
  });

  useEffect(() => {
    if (!visible) return;

    if (mode === 'create') {
      createForm.reset({
        name: '',
        type: initialType,
        icon: 'tag',
      });
      return;
    }

    editForm.reset({
      name: initialCategory?.name ?? '',
      icon: initialCategory?.icon ?? 'tag',
    });
  }, [visible, mode, initialCategory, initialType, createForm, editForm]);

  const selectedIcon =
    mode === 'create'
      ? (createForm.watch('icon') ?? 'tag')
      : (editForm.watch('icon') ?? 'tag');

  function renderIconPicker(
    onChange: (icon: CategoryIconName) => void,
  ) {
    return (
      <View style={styles.iconGrid}>
        {CATEGORY_ICON_OPTIONS.map((icon) => {
          const selected = selectedIcon === icon;
          return (
            <Pressable
              key={icon}
              accessibilityRole="button"
              accessibilityLabel={`Select ${icon} icon`}
              onPress={() => onChange(icon)}
              style={[styles.iconOption, selected ? styles.iconOptionSelected : null]}
            >
              <Feather
                name={icon}
                size={18}
                color={selected ? '#2563eb' : '#64748b'}
              />
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.handle} />
          <Text style={styles.title}>
            {mode === 'create' ? 'Add Category' : 'Edit Category'}
          </Text>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.form}
          >
            {mode === 'create' ? (
              <>
                <Controller
                  control={createForm.control}
                  name="name"
                  render={({ field: { onChange, onBlur, value }, fieldState }) => (
                    <Input
                      label="Category Name"
                      placeholder="e.g. Groceries"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={fieldState.error?.message}
                    />
                  )}
                />

                <View style={styles.field}>
                  <Text style={styles.label}>Category Type</Text>
                  <View style={styles.typeRow}>
                    {TYPE_OPTIONS.map((option) => {
                      const selected = createForm.watch('type') === option.value;
                      return (
                        <Pressable
                          key={option.value}
                          onPress={() => createForm.setValue('type', option.value)}
                          style={[
                            styles.typeChip,
                            selected ? styles.typeChipSelected : null,
                          ]}
                        >
                          <Text
                            style={[
                              styles.typeChipText,
                              selected ? styles.typeChipTextSelected : null,
                            ]}
                          >
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.field}>
                  <Text style={styles.label}>Icon (optional)</Text>
                  <Controller
                    control={createForm.control}
                    name="icon"
                    render={({ field: { onChange } }) =>
                      renderIconPicker((icon) => onChange(icon))
                    }
                  />
                </View>
              </>
            ) : (
              <>
                <Controller
                  control={editForm.control}
                  name="name"
                  render={({ field: { onChange, onBlur, value }, fieldState }) => (
                    <Input
                      label="Category Name"
                      placeholder="e.g. Groceries"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={fieldState.error?.message}
                    />
                  )}
                />

                {initialCategory ? (
                  <View style={styles.field}>
                    <Text style={styles.label}>Category Type</Text>
                    <Text style={styles.lockedType}>
                      {TYPE_OPTIONS.find((o) => o.value === initialCategory.type)?.label}
                      {' '}(locked)
                    </Text>
                  </View>
                ) : null}

                <View style={styles.field}>
                  <Text style={styles.label}>Icon</Text>
                  <Controller
                    control={editForm.control}
                    name="icon"
                    render={({ field: { onChange } }) =>
                      renderIconPicker((icon) => onChange(icon))
                    }
                  />
                </View>
              </>
            )}

            {errorMessage ? (
              <Text style={styles.error}>{errorMessage}</Text>
            ) : null}
          </ScrollView>

          <View style={styles.actions}>
            <View style={styles.actionFlex}>
              <Button title="Cancel" variant="secondary" onPress={onClose} />
            </View>
            <View style={styles.actionFlex}>
              <Button
                title={mode === 'create' ? 'Save Category' : 'Save Changes'}
                loading={loading}
                onPress={() => {
                  if (mode === 'create') {
                    void createForm.handleSubmit(onSubmitCreate)();
                    return;
                  }
                  void editForm.handleSubmit(onSubmitEdit)();
                }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    maxHeight: '88%',
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: '#cbd5e1',
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 16,
  },
  form: {
    gap: 16,
    paddingBottom: 16,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#334155',
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f8fafc',
  },
  typeChipSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  typeChipText: {
    fontSize: 13,
    color: '#64748b',
    fontWeight: '500',
  },
  typeChipTextSelected: {
    color: '#2563eb',
  },
  lockedType: {
    fontSize: 14,
    color: '#64748b',
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  iconOption: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
  iconOptionSelected: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  error: {
    color: '#ef4444',
    fontSize: 14,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 8,
  },
  actionFlex: {
    flex: 1,
  },
});

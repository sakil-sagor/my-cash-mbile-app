import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import type { CategoryDto, CategoryType } from '@/types/api.types';
import { parseApiError } from '@/utils/error.util';
import { useMemo, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryFormModal } from '../components/CategoryFormModal';
import { CategoryListItem } from '../components/CategoryListItem';
import { DeleteCategoryDialog } from '../components/DeleteCategoryDialog';
import {
    useCategories,
    useCreateCategory,
    useDeleteCategory,
    useUpdateCategory,
} from '../hooks/useCategories';
import type {
    CreateCategoryFormValues,
    EditCategoryFormValues,
} from '../types/category.schemas';
import { useAuth } from '@/hooks/useAuth';

const TABS: { key: CategoryType; label: string }[] = [
  { key: 'INCOME', label: 'Income' },
  { key: 'EXPENSE', label: 'Expense' },
  { key: 'BORROW', label: 'Borrow' },
  { key: 'LENT', label: 'Lent' },
];

export function CategoriesScreen() {
  const [activeType, setActiveType] = useState<CategoryType>('INCOME');
  const [formVisible, setFormVisible] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [editingCategory, setEditingCategory] = useState<CategoryDto | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryDto | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useCategories(activeType);
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();
  const { migrationInProgress } = useAuth();

  const categories = useMemo(() => data ?? [], [data]);

  function showSuccess(message: string) {
    setSuccessMessage(message);
    setTimeout(() => setSuccessMessage(null), 2500);
  }

  function openCreate() {
    setFormMode('create');
    setEditingCategory(null);
    setFormError(null);
    setFormVisible(true);
  }

  function openEdit(category: CategoryDto) {
    setFormMode('edit');
    setEditingCategory(category);
    setFormError(null);
    setFormVisible(true);
  }

  function closeForm() {
    setFormVisible(false);
    setFormError(null);
    setEditingCategory(null);
  }

  async function handleCreate(values: CreateCategoryFormValues) {
    if (migrationInProgress) {
      return;
    }
    setFormError(null);
    try {
      await createMutation.mutateAsync({
        name: values.name,
        type: values.type,
        icon: values.icon ?? 'tag',
      });
      closeForm();
      showSuccess('Category created');
    } catch (err) {
      setFormError(parseApiError(err));
    }
  }

  async function handleEdit(values: EditCategoryFormValues) {
    if (!editingCategory || migrationInProgress) return;
    setFormError(null);
    try {
      await updateMutation.mutateAsync({
        id: editingCategory.id,
        input: {
          name: values.name,
          icon: values.icon,
        },
      });
      closeForm();
      showSuccess('Category updated');
    } catch (err) {
      setFormError(parseApiError(err));
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget || migrationInProgress) return;
    setDeleteError(null);
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      showSuccess('Category deleted');
    } catch (err) {
      setDeleteError(parseApiError(err));
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Categories</Text>
          <Text style={styles.subtitle}>Manage your financial categories.</Text>
        </View>
        <Button
          title="Add Category"
          disabled={migrationInProgress}
          onPress={openCreate}
        />
      </View>

      <View style={styles.tabs}>
        {TABS.map((tab) => {
          const active = tab.key === activeType;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setActiveType(tab.key)}
              style={[styles.tab, active ? styles.tabActive : null]}
            >
              <Text style={[styles.tabText, active ? styles.tabTextActive : null]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {successMessage ? (
        <View style={styles.successBanner}>
          <Text style={styles.successText}>{successMessage}</Text>
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={styles.stateText}>Loading categories…</Text>
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{parseApiError(error)}</Text>
          <Button title="Try again" variant="secondary" onPress={() => void refetch()} />
        </View>
      ) : (
        <FlatList
          data={categories}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.list,
            categories.length === 0 ? styles.listEmpty : null,
          ]}
          refreshing={isFetching && !isLoading}
          onRefresh={() => void refetch()}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.stateText}>No categories in this type yet.</Text>
              <Button
                title="Add Category"
                disabled={migrationInProgress}
                onPress={openCreate}
              />
            </View>
          }
          renderItem={({ item }) => (
            <CategoryListItem
              category={item}
              onEdit={openEdit}
              onDelete={(category) => {
                setDeleteError(null);
                setDeleteTarget(category);
              }}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}

      <CategoryFormModal
        visible={formVisible}
        mode={formMode}
        initialCategory={editingCategory}
        initialType={activeType}
        loading={createMutation.isPending || updateMutation.isPending}
        errorMessage={formError}
        onClose={closeForm}
        onSubmitCreate={(values) => void handleCreate(values)}
        onSubmitEdit={(values) => void handleEdit(values)}
      />

      <DeleteCategoryDialog
        visible={deleteTarget !== null}
        category={deleteTarget}
        loading={deleteMutation.isPending}
        errorMessage={deleteError}
        onCancel={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    gap: 14,
  },
  headerText: {
    gap: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tabActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.accent,
  },
  successBanner: {
    marginHorizontal: 20,
    marginBottom: 8,
    backgroundColor: colors.incomeSoft,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#A8DFC4',
  },
  successText: {
    color: colors.income,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  listEmpty: {
    flexGrow: 1,
  },
  separator: {
    height: 10,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  stateText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: colors.error,
    textAlign: 'center',
  },
});

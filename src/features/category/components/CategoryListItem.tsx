import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { CategoryDto } from '@/types/api.types';
import type { CategoryIconName } from '../constants/default-icons';
import { CATEGORY_ICON_OPTIONS } from '../constants/default-icons';

interface CategoryListItemProps {
  category: CategoryDto;
  onEdit: (category: CategoryDto) => void;
  onDelete: (category: CategoryDto) => void;
}

function resolveIcon(icon: string): CategoryIconName {
  if ((CATEGORY_ICON_OPTIONS as string[]).includes(icon)) {
    return icon as CategoryIconName;
  }
  return 'tag';
}

const TYPE_LABELS: Record<CategoryDto['type'], string> = {
  INCOME: 'Income',
  EXPENSE: 'Expense',
  BORROW: 'Borrow',
  LENT: 'Lent',
};

export function CategoryListItem({
  category,
  onEdit,
  onDelete,
}: CategoryListItemProps) {
  return (
    <View style={styles.card}>
      <View style={styles.iconWrap}>
        <Feather name={resolveIcon(category.icon)} size={18} color="#2563eb" />
      </View>

      <View style={styles.content}>
        <Text style={styles.name}>{category.name}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{TYPE_LABELS[category.type]}</Text>
          <View
            style={[
              styles.badge,
              category.isDefault ? styles.defaultBadge : styles.customBadge,
            ]}
          >
            <Text
              style={[
                styles.badgeText,
                category.isDefault ? styles.defaultBadgeText : styles.customBadgeText,
              ]}
            >
              {category.isDefault ? 'Default' : 'Custom'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Edit ${category.name}`}
          onPress={() => onEdit(category)}
          hitSlop={8}
          style={styles.actionButton}
        >
          <Feather name="edit-2" size={16} color="#64748b" />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Delete ${category.name}`}
          onPress={() => onDelete(category)}
          hitSlop={8}
          style={styles.actionButton}
        >
          <Feather name="trash-2" size={16} color="#e11d48" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  meta: {
    fontSize: 12,
    color: '#64748b',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  defaultBadge: {
    backgroundColor: '#f1f5f9',
  },
  customBadge: {
    backgroundColor: '#eff6ff',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  defaultBadgeText: {
    color: '#64748b',
  },
  customBadgeText: {
    color: '#2563eb',
  },
  actions: {
    flexDirection: 'row',
    gap: 4,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
});

import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  colors,
  minTouchTarget,
  shadows,
  spacing,
  typography,
} from '@/constants/theme';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

type NavItemId = 'home' | 'reports' | 'add' | 'category' | 'menu';

interface NavItem {
  id: NavItemId;
  label: string;
  icon: FeatherIconName;
  isCenter?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'reports', label: 'Reports', icon: 'bar-chart-2' },
  { id: 'add', label: 'Add', icon: 'plus', isCenter: true },
  { id: 'category', label: 'Category', icon: 'tag' },
  { id: 'menu', label: 'Menu', icon: 'menu' },
];

export type BottomNavActiveTab = 'home' | 'reports' | 'category' | 'add';

interface BottomNavBarProps {
  activeTab?: BottomNavActiveTab;
  onMenuPress: () => void;
  onAddPress: () => void;
  onReportsPress: () => void;
  onCategoriesPress: () => void;
  onHomePress?: () => void;
}

export function BottomNavBar({
  activeTab = 'home',
  onMenuPress,
  onAddPress,
  onReportsPress,
  onCategoriesPress,
  onHomePress,
}: BottomNavBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.bar,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
    >
      {NAV_ITEMS.map((item) => {
        if (item.isCenter) {
          const isAddActive = activeTab === 'add';
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              onPress={onAddPress}
              style={styles.centerSlot}
            >
              <View
                style={[
                  styles.addButton,
                  isAddActive ? styles.addButtonActive : null,
                ]}
              >
                <Feather name={item.icon} size={26} color={colors.surface} />
              </View>
              <Text
                style={[
                  styles.addLabel,
                  {
                    color: isAddActive ? colors.accent : colors.textMuted,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        }

        const isActive =
          (item.id === 'home' && activeTab === 'home') ||
          (item.id === 'reports' && activeTab === 'reports') ||
          (item.id === 'category' && activeTab === 'category') ||
          (item.id === 'add' && activeTab === 'add');
        const color = isActive ? colors.accent : colors.textMuted;

        let onPress: (() => void) | undefined;
        if (item.id === 'menu') {
          onPress = onMenuPress;
        } else if (item.id === 'reports') {
          onPress = onReportsPress;
        } else if (item.id === 'category') {
          onPress = onCategoriesPress;
        } else if (item.id === 'home') {
          onPress = onHomePress;
        }

        return (
          <Pressable
            key={item.id}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={onPress}
            style={({ pressed }) => [
              styles.item,
              pressed ? styles.itemPressed : null,
            ]}
          >
            <Feather name={item.icon} size={22} color={color} />
            <Text style={[styles.label, { color }]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.sm,
    ...shadows.nav,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: minTouchTarget,
    paddingVertical: spacing.sm,
    borderRadius: 12,
  },
  itemPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.xs,
    marginTop: -20,
    minHeight: minTouchTarget + 20,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonActive: {
    backgroundColor: colors.accentPressed,
  },
  addLabel: {
    ...typography.caption,
    fontSize: 11,
  },
  label: {
    ...typography.caption,
    fontSize: 11,
  },
});

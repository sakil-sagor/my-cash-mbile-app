import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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

const ACTIVE_COLOR = '#2563eb';
const INACTIVE_COLOR = '#94a3b8';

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
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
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
                <Feather name={item.icon} size={26} color="#fff" />
              </View>
              <Text
                style={[
                  styles.addLabel,
                  { color: isAddActive ? ACTIVE_COLOR : INACTIVE_COLOR },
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
        const color = isActive ? ACTIVE_COLOR : INACTIVE_COLOR;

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
            style={styles.item}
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
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
    paddingHorizontal: 8,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: -22,
  },
  addButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonActive: {
    backgroundColor: '#1d4ed8',
  },
  addLabel: {
    fontSize: 11,
    fontWeight: '500',
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
  },
});

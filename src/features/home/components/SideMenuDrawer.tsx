import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CURRENCIES, getCurrency } from '@/constants/currencies';
import {
  colors,
  hitSlop,
  minTouchTarget,
  radii,
  spacing,
  typography,
} from '@/constants/theme';
import type { AppTabParamList } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferences.store';
import { useAuth } from '@/hooks/useAuth';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface MenuItem {
  id: string;
  label: string;
  icon: FeatherIconName;
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
  { id: 'currency', label: 'Currency', icon: 'dollar-sign' },
];

const GUEST_AUTH_ITEMS: MenuItem[] = [
  { id: 'login', label: 'Sign in', icon: 'log-in' },
  { id: 'register', label: 'Create account', icon: 'user-plus' },
];

const PANEL_WIDTH = Math.min(Dimensions.get('window').width * 0.78, 320);
const ANIMATION_MS = 220;

type SideMenuRoute = keyof Pick<AppTabParamList, 'Profile' | 'Settings'>;

interface SideMenuDrawerProps {
  visible: boolean;
  onClose: () => void;
  onNavigate: (route: SideMenuRoute) => void;
  onAuthNavigate?: (route: 'Login' | 'Register') => void;
}

export function SideMenuDrawer({
  visible,
  onClose,
  onNavigate,
  onAuthNavigate,
}: SideMenuDrawerProps) {
  const insets = useSafeAreaInsets();
  const { isGuest } = useAuth();
  const currencyCode = usePreferencesStore((state) => state.currencyCode);
  const setCurrency = usePreferencesStore((state) => state.setCurrency);
  const menuItems = isGuest ? [...MENU_ITEMS, ...GUEST_AUTH_ITEMS] : MENU_ITEMS;
  const [mounted, setMounted] = useState(visible);
  const [currencySheetOpen, setCurrencySheetOpen] = useState(false);
  const slideX = useRef(new Animated.Value(PANEL_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  const selectedCurrency = getCurrency(currencyCode);

  function handleItemPress(itemId: string) {
    if (itemId === 'currency') {
      setCurrencySheetOpen(true);
      return;
    }

    onClose();
    if (itemId === 'profile') {
      onNavigate('Profile');
      return;
    }
    if (itemId === 'settings') {
      onNavigate('Settings');
      return;
    }
    if (itemId === 'login') {
      onAuthNavigate?.('Login');
      return;
    }
    if (itemId === 'register') {
      onAuthNavigate?.('Register');
    }
  }

  function handleSelectCurrency(code: string) {
    void setCurrency(code);
    setCurrencySheetOpen(false);
    onClose();
  }

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: visible ? 0 : PANEL_WIDTH,
        duration: ANIMATION_MS,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: visible ? 1 : 0,
        duration: ANIMATION_MS,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished && !visible) {
        setMounted(false);
        setCurrencySheetOpen(false);
      }
    });
  }, [visible, slideX, backdropOpacity]);

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close menu"
            style={StyleSheet.absoluteFill}
            onPress={onClose}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.panel,
            {
              width: PANEL_WIDTH,
              paddingTop: insets.top + spacing.md,
              paddingBottom: Math.max(insets.bottom, spacing.lg),
              transform: [{ translateX: slideX }],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Menu</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close menu"
              onPress={onClose}
              hitSlop={hitSlop.md}
              style={styles.closeButton}
            >
              <Feather name="x" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.list}>
            {menuItems.map((item) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={
                  item.id === 'currency'
                    ? `Currency, ${selectedCurrency.code}`
                    : item.label
                }
                onPress={() => handleItemPress(item.id)}
                style={({ pressed }) => [
                  styles.menuRow,
                  pressed ? styles.menuRowPressed : null,
                ]}
              >
                <View style={styles.menuIconWrap}>
                  <Feather name={item.icon} size={18} color={colors.accent} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                {item.id === 'currency' ? (
                  <Text style={styles.menuValue}>{selectedCurrency.code}</Text>
                ) : null}
                <Feather name="chevron-right" size={18} color={colors.border} />
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </View>

      <Modal
        visible={currencySheetOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCurrencySheetOpen(false)}
      >
        <Pressable
          style={styles.sheetBackdrop}
          onPress={() => setCurrencySheetOpen(false)}
        >
          <Pressable
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, spacing.lg) },
            ]}
            onPress={(event) => event.stopPropagation()}
          >
            <Text style={styles.sheetTitle}>Select currency</Text>
            <ScrollView style={styles.sheetList}>
              {CURRENCIES.map((currency) => (
                <Pressable
                  key={currency.code}
                  accessibilityRole="button"
                  accessibilityLabel={`${currency.name}, ${currency.code}`}
                  style={({ pressed }) => [
                    styles.sheetItem,
                    pressed ? styles.sheetItemPressed : null,
                  ]}
                  onPress={() => handleSelectCurrency(currency.code)}
                >
                  <View style={styles.sheetSymbolWrap}>
                    <Text style={styles.sheetSymbol}>{currency.symbol}</Text>
                  </View>
                  <View style={styles.sheetMeta}>
                    <Text style={styles.sheetItemText}>{currency.name}</Text>
                    <Text style={styles.sheetItemCode}>{currency.code}</Text>
                  </View>
                  {currencyCode === currency.code ? (
                    <Feather name="check" size={18} color={colors.accent} />
                  ) : null}
                </Pressable>
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
  },
  panel: {
    height: '100%',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xl,
    borderTopLeftRadius: radii.lg,
    borderBottomLeftRadius: radii.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
  headerTitle: {
    ...typography.heading,
    color: colors.text,
  },
  closeButton: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.page,
  },
  list: {
    gap: spacing.xs,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md + 2,
    minHeight: minTouchTarget + 8,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
  },
  menuRowPressed: {
    backgroundColor: colors.page,
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  menuValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: colors.backdrop,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.xl,
    maxHeight: '70%',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sheetList: {
    marginBottom: spacing.sm,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: minTouchTarget + 8,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  sheetItemPressed: {
    backgroundColor: colors.page,
  },
  sheetSymbolWrap: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSymbol: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent,
  },
  sheetMeta: {
    flex: 1,
    gap: 2,
  },
  sheetItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
  sheetItemCode: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});

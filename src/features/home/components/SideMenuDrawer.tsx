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
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CURRENCIES, getCurrency } from '@/constants/currencies';
import type { AppTabParamList } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferences.store';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface MenuItem {
  id: string;
  label: string;
  icon: FeatherIconName;
}

const MENU_ITEMS: MenuItem[] = [
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'currency', label: 'Currency', icon: 'dollar-sign' },
  { id: 'reports', label: 'Reports', icon: 'bar-chart-2' },
];

const PANEL_WIDTH = Math.min(Dimensions.get('window').width * 0.78, 320);
const ANIMATION_MS = 220;

interface SideMenuDrawerProps {
  visible: boolean;
  onClose: () => void;
}

export function SideMenuDrawer({ visible, onClose }: SideMenuDrawerProps) {
  const insets = useSafeAreaInsets();
  const navigation =
    useNavigation<BottomTabNavigationProp<AppTabParamList>>();
  const currencyCode = usePreferencesStore((state) => state.currencyCode);
  const setCurrency = usePreferencesStore((state) => state.setCurrency);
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
      navigation.navigate('Profile');
    } else if (itemId === 'reports') {
      navigation.navigate('Reports');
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
              paddingTop: insets.top + 12,
              paddingBottom: Math.max(insets.bottom, 16),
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
              hitSlop={12}
              style={styles.closeButton}
            >
              <Feather name="x" size={22} color="#64748b" />
            </Pressable>
          </View>

          <View style={styles.list}>
            {MENU_ITEMS.map((item) => (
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
                  <Feather name={item.icon} size={18} color="#2563eb" />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                {item.id === 'currency' ? (
                  <Text style={styles.menuValue}>{selectedCurrency.code}</Text>
                ) : null}
                <Feather name="chevron-right" size={18} color="#cbd5e1" />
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
              { paddingBottom: Math.max(insets.bottom, 16) },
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
                  style={styles.sheetItem}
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
                    <Feather name="check" size={18} color="#2563eb" />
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
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  panel: {
    height: '100%',
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    shadowColor: '#0f172a',
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f172a',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
  },
  list: {
    gap: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  menuRowPressed: {
    backgroundColor: '#f8fafc',
  },
  menuIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  menuValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 16,
    paddingHorizontal: 20,
    maxHeight: '70%',
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  sheetList: {
    marginBottom: 8,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e2e8f0',
  },
  sheetSymbolWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetSymbol: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2563eb',
  },
  sheetMeta: {
    flex: 1,
    gap: 2,
  },
  sheetItemText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0f172a',
  },
  sheetItemCode: {
    fontSize: 13,
    color: '#64748b',
  },
});

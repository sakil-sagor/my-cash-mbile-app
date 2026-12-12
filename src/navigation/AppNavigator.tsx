import {
  BottomNavBar,
  type BottomNavActiveTab,
} from '@/features/home/components/BottomNavBar';
import { SideMenuDrawer } from '@/features/home/components/SideMenuDrawer';
import { CategoriesScreen } from '@/features/category/screens/CategoriesScreen';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { ProfileScreen } from '@/features/home/screens/ProfileScreen';
import { ReportsScreen } from '@/features/home/screens/ReportsScreen';
import { SettingsScreen } from '@/features/settings/screens/SettingsScreen';
import { AddTransactionScreen } from '@/features/transaction/screens/AddTransactionScreen';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
  type BottomTabNavigationProp,
} from '@react-navigation/bottom-tabs';
import { useCallback, useRef, useState } from 'react';
import { colors } from '@/constants/theme';
import type { AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();

const stackHeaderOptions = {
  headerShown: true,
  headerTintColor: colors.accent,
  headerTitleStyle: { color: colors.text, fontWeight: '600' as const },
  headerStyle: { backgroundColor: colors.page },
  headerShadowVisible: false,
};

function routeToActiveTab(
  routeName: keyof AppTabParamList,
): BottomNavActiveTab {
  switch (routeName) {
    case 'Reports':
      return 'reports';
    case 'Categories':
      return 'category';
    case 'AddTransaction':
      return 'add';
    case 'Profile':
    case 'Settings':
    case 'Home':
    default:
      return 'home';
  }
}

interface AppTabBarProps extends BottomTabBarProps {
  onMenuPress: () => void;
}

function AppTabBar({ state, navigation, onMenuPress }: AppTabBarProps) {
  const currentRoute = state.routes[state.index];
  const activeTab = routeToActiveTab(
    currentRoute.name as keyof AppTabParamList,
  );

  return (
    <BottomNavBar
      activeTab={activeTab}
      onMenuPress={onMenuPress}
      onHomePress={() => navigation.navigate('Home')}
      onReportsPress={() => navigation.navigate('Reports')}
      onAddPress={() => navigation.navigate('AddTransaction')}
      onCategoriesPress={() => navigation.navigate('Categories')}
    />
  );
}

export function AppNavigator() {
  const [menuOpen, setMenuOpen] = useState(false);
  const tabNavigationRef =
    useRef<BottomTabNavigationProp<AppTabParamList> | null>(null);

  const openMenu = useCallback(() => {
    setMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const handleMenuNavigate = useCallback(
    (route: keyof Pick<AppTabParamList, 'Profile' | 'Settings'>) => {
      tabNavigationRef.current?.navigate(route);
    },
    [],
  );

  return (
    <>
      <Tab.Navigator
        screenOptions={{ headerShown: false }}
        tabBar={(props) => {
          tabNavigationRef.current = props.navigation;
          return <AppTabBar {...props} onMenuPress={openMenu} />;
        }}
      >
        <Tab.Screen name="Home" component={HomeScreen} />
        <Tab.Screen
          name="Reports"
          component={ReportsScreen}
          options={{
            ...stackHeaderOptions,
            title: 'Reports',
          }}
        />
        <Tab.Screen
          name="AddTransaction"
          component={AddTransactionScreen}
          options={{
            ...stackHeaderOptions,
            title: 'Add Transaction',
          }}
        />
        <Tab.Screen
          name="Categories"
          component={CategoriesScreen}
          options={{
            ...stackHeaderOptions,
            title: 'Categories',
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={{
            ...stackHeaderOptions,
            title: 'Profile',
          }}
        />
        <Tab.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            ...stackHeaderOptions,
            title: 'Settings',
          }}
        />
      </Tab.Navigator>
      <SideMenuDrawer
        visible={menuOpen}
        onClose={closeMenu}
        onNavigate={handleMenuNavigate}
      />
    </>
  );
}

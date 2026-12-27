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
import { EditTransactionScreen } from '@/features/transaction/screens/EditTransactionScreen';
import { TransactionDetailScreen } from '@/features/transaction/screens/TransactionDetailScreen';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import { GuestMigrationReviewScreen } from '@/features/guest/screens/GuestMigrationReviewScreen';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback, useEffect, useRef, useState } from 'react';
import { colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import type { AppStackParamList, AppTabParamList } from './types';

const Tab = createBottomTabNavigator<AppTabParamList>();
const Stack = createNativeStackNavigator<AppStackParamList>();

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

function AppTabs() {
  const [menuOpen, setMenuOpen] = useState(false);
  const tabNavigationRef = useRef<BottomTabBarProps['navigation'] | null>(
    null,
  );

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

  const stackNavigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();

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
        onAuthNavigate={(route) => stackNavigation.navigate(route)}
      />
    </>
  );
}

export function AppNavigator() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const { migrationRequired, sessionKind } = useAuth();
  const openedMigrationReviewRef = useRef(false);

  useEffect(() => {
    if (!(migrationRequired && sessionKind === 'registered')) {
      if (!migrationRequired) {
        openedMigrationReviewRef.current = false;
      }
      return;
    }

    if (!openedMigrationReviewRef.current) {
      openedMigrationReviewRef.current = true;
      navigation.navigate('GuestMigrationReview');
    }
  }, [migrationRequired, navigation, sessionKind]);

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Tabs"
        component={AppTabs}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TransactionDetail"
        component={TransactionDetailScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Transaction',
        }}
      />
      <Stack.Screen
        name="EditTransaction"
        component={EditTransactionScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Edit Transaction',
        }}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Sign in',
        }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Create account',
        }}
      />
      <Stack.Screen
        name="GuestMigrationReview"
        component={GuestMigrationReviewScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Move guest data',
        }}
      />
    </Stack.Navigator>
  );
}

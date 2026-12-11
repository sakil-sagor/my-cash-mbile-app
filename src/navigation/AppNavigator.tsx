import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CategoriesScreen } from '@/features/category/screens/CategoriesScreen';
import { HomeScreen } from '@/features/home/screens/HomeScreen';
import { AddTransactionScreen } from '@/features/transaction/screens/AddTransactionScreen';
import { HistoryScreen } from '@/features/transaction/screens/HistoryScreen';
import type { AppStackParamList } from './types';

const Stack = createNativeStackNavigator<AppStackParamList>();

const stackHeaderOptions = {
  headerShown: true,
  headerTintColor: '#2563eb',
  headerTitleStyle: { color: '#0f172a', fontWeight: '600' as const },
  headerStyle: { backgroundColor: '#f8fafc' },
  headerShadowVisible: false,
};

export function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Categories"
        component={CategoriesScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Categories',
        }}
      />
      <Stack.Screen
        name="AddTransaction"
        component={AddTransactionScreen}
        options={{
          ...stackHeaderOptions,
          title: 'Add Transaction',
        }}
      />
      <Stack.Screen
        name="History"
        component={HistoryScreen}
        options={{
          ...stackHeaderOptions,
          title: 'History',
        }}
      />
    </Stack.Navigator>
  );
}

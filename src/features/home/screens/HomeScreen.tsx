import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNavBar } from '@/features/home/components/BottomNavBar';
import { SideMenuDrawer } from '@/features/home/components/SideMenuDrawer';
import { SummaryCard } from '@/features/home/components/SummaryCard';

export function HomeScreen() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.content}>
        <View style={styles.cardsRow}>
          <SummaryCard
            title="Income"
            amount="€0.00"
            subtitle="This Month"
            icon="trending-up"
            backgroundColor="#ecfdf5"
            iconColor="#059669"
          />
          <SummaryCard
            title="Expense"
            amount="€0.00"
            subtitle="This Month"
            icon="trending-down"
            backgroundColor="#fff1f2"
            iconColor="#e11d48"
          />
        </View>
      </View>
      <BottomNavBar onMenuPress={() => setMenuOpen(true)} />
      <SideMenuDrawer visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 12,
  },
});

import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { formatDisplayDate } from '@/utils/date.util';
import { parseApiError } from '@/utils/error.util';
import type { AppStackParamList } from '@/navigation/types';

function getInitials(name: string | null, email: string): string {
  const source = name?.trim() || email.trim();
  if (!source) {
    return '?';
  }

  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

interface DetailRowProps {
  label: string;
  value: string;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue} selectable>
        {value}
      </Text>
    </View>
  );
}

export function ProfileScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<AppStackParamList>>();
  const {
    user,
    guest,
    isGuest,
    fetchProfile,
    logout,
    sessionNotice,
    clearSessionNotice,
    migrationRequired,
  } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (isGuest) {
      return;
    }

    try {
      setErrorMessage(null);
      await fetchProfile();
    } catch (error) {
      setErrorMessage(parseApiError(error));
    }
  }, [fetchProfile, isGuest]);

  useFocusEffect(
    useCallback(() => {
      void loadProfile();
    }, [loadProfile]),
  );

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadProfile();
    } finally {
      setIsRefreshing(false);
    }
  }, [loadProfile]);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await logout();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (isGuest) {
    const displayName = guest?.displayName ?? 'Guest';

    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.hero}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>G</Text>
            </View>
            <Text style={styles.name}>{displayName}</Text>
            <Text style={styles.email}>Guest session</Text>
          </View>

          {sessionNotice ? (
            <Text style={styles.notice}>{sessionNotice}</Text>
          ) : null}

          <View style={styles.card}>
            <DetailRow label="Guest ID" value={displayName} />
            <View style={styles.divider} />
            <DetailRow
              label="Status"
              value="Using My Cash without an account"
            />
          </View>

          <Button
            title="Sign in"
            onPress={() => {
              clearSessionNotice();
              navigation.navigate('Login');
            }}
          />
          <Button
            title="Create account"
            variant="secondary"
            onPress={() => {
              clearSessionNotice();
              navigation.navigate('Register');
            }}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      </SafeAreaView>
    );
  }

  const displayName = user.name?.trim() || 'No name set';
  const memberSince = user.createdAt
    ? formatDisplayDate(user.createdAt)
    : '—';

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.hero}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {getInitials(user.name, user.email)}
            </Text>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        {errorMessage ? (
          <Text style={styles.error}>{errorMessage}</Text>
        ) : null}

        <View style={styles.card}>
          <DetailRow label="Name" value={displayName} />
          <View style={styles.divider} />
          <DetailRow label="Email" value={user.email} />
          <View style={styles.divider} />
          <DetailRow label="User ID" value={user.id} />
          <View style={styles.divider} />
          <DetailRow label="Member since" value={memberSince} />
        </View>

        {migrationRequired ? (
          <Button
            title="Finish moving guest data"
            onPress={() => navigation.navigate('GuestMigrationReview')}
          />
        ) : null}

        <Button
          title="Sign out"
          variant="secondary"
          loading={isSigningOut}
          onPress={() => {
            void handleSignOut();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    gap: 20,
    paddingBottom: 32,
  },
  hero: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.surface,
  },
  name: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.text,
  },
  email: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  error: {
    fontSize: 14,
    color: colors.expense,
    textAlign: 'center',
  },
  notice: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  detailRow: {
    paddingVertical: 14,
    gap: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.text,
  },
});

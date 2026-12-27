import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import type { AppStackParamList, AuthStackParamList } from '@/navigation/types';
import { useGoogleLogin } from '../hooks/useGoogleLogin';
import { parseApiError } from '@/utils/error.util';
import { navigateAfterAuth } from '../navigate-after-auth';

export function GoogleSignInButton() {
  const navigation =
    useNavigation<
      NativeStackNavigationProp<AppStackParamList & AuthStackParamList>
    >();
  const { sessionKind } = useAuth();
  const { signInWithGoogle, isConfigured, isReady, isPending, isError, error } =
    useGoogleLogin();
  const [localError, setLocalError] = useState<string | undefined>();
  const waitingForSessionRef = useRef(false);

  useEffect(() => {
    if (waitingForSessionRef.current && sessionKind === 'registered') {
      waitingForSessionRef.current = false;
      navigateAfterAuth(navigation);
    }
  }, [navigation, sessionKind]);

  const handlePress = async () => {
    setLocalError(undefined);
    try {
      waitingForSessionRef.current = true;
      await signInWithGoogle();
    } catch (err) {
      waitingForSessionRef.current = false;
      setLocalError(err instanceof Error ? err.message : 'Google sign-in failed');
    }
  };

  if (!isConfigured) {
    return null;
  }

  const errorMessage = localError ?? (isError ? parseApiError(error) : undefined);

  return (
    <View style={styles.container}>
      <View style={styles.dividerRow}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>or</Text>
        <View style={styles.divider} />
      </View>

      <Button
        title="Continue with Google"
        variant="secondary"
        loading={isPending}
        disabled={!isReady}
        onPress={handlePress}
      />

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  error: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
  },
});

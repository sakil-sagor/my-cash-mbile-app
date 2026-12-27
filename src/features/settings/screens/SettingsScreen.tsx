import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { DangerConfirmDialog } from '@/components/ui/DangerConfirmDialog';
import { Input } from '@/components/ui/Input';
import { colors, radii, spacing, typography } from '@/constants/theme';
import { useClearTransactions } from '@/features/transaction/hooks/useTransactions';
import { useAuth } from '@/hooks/useAuth';
import { queryClient } from '@/providers/AppProviders';
import { parseApiError } from '@/utils/error.util';
import {
  changePasswordApi,
  deleteAccountApi,
  updateProfileApi,
} from '../api/settings.api';
import {
  changePasswordSchema,
  setPasswordSchema,
  updateNameSchema,
  type ChangePasswordFormValues,
  type SetPasswordFormValues,
  type UpdateNameFormValues,
} from '../types/settings.schemas';

export function SettingsScreen() {
  const { user, fetchProfile, updateLocalUser, logout, isGuest, migrationInProgress } =
    useAuth();
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSuccess, setNameSuccess] = useState<string | null>(null);
  const [isSavingName, setIsSavingName] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [clearHistoryOpen, setClearHistoryOpen] = useState(false);
  const [clearHistoryTyped, setClearHistoryTyped] = useState('');
  const [clearHistoryError, setClearHistoryError] = useState<string | null>(
    null,
  );
  const [clearHistorySuccess, setClearHistorySuccess] = useState<string | null>(
    null,
  );
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [deleteAccountPassword, setDeleteAccountPassword] = useState('');
  const [deleteAccountTyped, setDeleteAccountTyped] = useState('');
  const [deleteAccountError, setDeleteAccountError] = useState<string | null>(
    null,
  );
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const clearHistoryMutation = useClearTransactions();

  const hasPassword = user?.hasPassword ?? false;

  const {
    control: nameControl,
    handleSubmit: handleNameSubmit,
    reset: resetNameForm,
    formState: { errors: nameErrors },
  } = useForm<UpdateNameFormValues>({
    resolver: zodResolver(updateNameSchema),
    defaultValues: { name: user?.name?.trim() ?? '' },
  });

  const {
    control: changePasswordControl,
    handleSubmit: handleChangePasswordSubmit,
    reset: resetChangePasswordForm,
    formState: { errors: changePasswordErrors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const {
    control: setPasswordControl,
    handleSubmit: handleSetPasswordSubmit,
    reset: resetSetPasswordForm,
    formState: { errors: setPasswordErrors },
  } = useForm<SetPasswordFormValues>({
    resolver: zodResolver(setPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  useEffect(() => {
    resetNameForm({ name: user?.name?.trim() ?? '' });
  }, [user?.name, resetNameForm]);

  useFocusEffect(
    useCallback(() => {
      if (isGuest) {
        return;
      }
      void fetchProfile().catch(() => {
        // Keep existing local user if refresh fails.
      });
    }, [fetchProfile, isGuest]),
  );

  async function onSaveName(values: UpdateNameFormValues) {
    setNameError(null);
    setNameSuccess(null);
    setIsSavingName(true);

    try {
      const profile = await updateProfileApi({ name: values.name });
      updateLocalUser({ name: profile.name, hasPassword: profile.hasPassword });
      resetNameForm({ name: profile.name?.trim() ?? '' });
      setNameSuccess('Name updated');
    } catch (error) {
      setNameError(parseApiError(error));
    } finally {
      setIsSavingName(false);
    }
  }

  async function onChangePassword(values: ChangePasswordFormValues) {
    setPasswordError(null);
    setPasswordSuccess(null);
    setIsSavingPassword(true);

    try {
      await changePasswordApi({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      updateLocalUser({ hasPassword: true });
      resetChangePasswordForm();
      setPasswordSuccess('Password updated');
    } catch (error) {
      setPasswordError(parseApiError(error));
    } finally {
      setIsSavingPassword(false);
    }
  }

  function closeClearHistoryDialog() {
    setClearHistoryOpen(false);
    setClearHistoryTyped('');
    setClearHistoryError(null);
  }

  function closeDeleteAccountDialog() {
    setDeleteAccountOpen(false);
    setDeleteAccountPassword('');
    setDeleteAccountTyped('');
    setDeleteAccountError(null);
  }

  async function handleClearHistory() {
    setClearHistoryError(null);
    setClearHistorySuccess(null);

    if (migrationInProgress) {
      setClearHistoryError('Wait for guest data migration to finish.');
      return;
    }

    try {
      const result = await clearHistoryMutation.mutateAsync();
      closeClearHistoryDialog();
      setClearHistorySuccess(
        result.deletedCount === 1
          ? '1 transaction deleted'
          : `${result.deletedCount} transactions deleted`,
      );
    } catch (error) {
      setClearHistoryError(parseApiError(error));
    }
  }

  async function handleDeleteAccount() {
    setDeleteAccountError(null);
    setIsDeletingAccount(true);

    try {
      await deleteAccountApi(
        hasPassword
          ? { password: deleteAccountPassword }
          : { confirmation: deleteAccountTyped.trim() },
      );
      queryClient.clear();
      await logout();
    } catch (error) {
      setDeleteAccountError(parseApiError(error));
    } finally {
      setIsDeletingAccount(false);
    }
  }

  async function onSetPassword(values: SetPasswordFormValues) {
    setPasswordError(null);
    setPasswordSuccess(null);
    setIsSavingPassword(true);

    try {
      await changePasswordApi({
        newPassword: values.newPassword,
      });
      updateLocalUser({ hasPassword: true });
      resetSetPasswordForm();
      setPasswordSuccess('Password set');
    } catch (error) {
      setPasswordError(parseApiError(error));
    } finally {
      setIsSavingPassword(false);
    }
  }

  if (isGuest) {
    return (
      <SafeAreaView style={styles.safe} edges={['bottom']}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Guest session</Text>
            <Text style={styles.sectionHint}>
              You are using My Cash without an account. Sign in or create an
              account to keep this data with a registered profile.
            </Text>
          </View>
          <View style={styles.dangerSection}>
            <Text style={styles.sectionTitle}>Danger zone</Text>
            <Text style={styles.sectionHint}>
              Clearing history permanently deletes guest transactions.
              Categories stay.
            </Text>
            {clearHistorySuccess ? (
              <Text style={styles.success}>{clearHistorySuccess}</Text>
            ) : null}
            <Button
              title="Clear all history"
              variant="danger"
              onPress={() => {
                setClearHistorySuccess(null);
                setClearHistoryError(null);
                setClearHistoryTyped('');
                setClearHistoryOpen(true);
              }}
            />
          </View>
        </ScrollView>
        <DangerConfirmDialog
          visible={clearHistoryOpen}
          title="Clear all history?"
          message="This permanently deletes every transaction in this guest session. Categories stay. This cannot be undone."
          confirmLabel="Clear history"
          loading={clearHistoryMutation.isPending}
          errorMessage={clearHistoryError}
          confirmationPhrase="DELETE"
          typedValue={clearHistoryTyped}
          onTypedValueChange={setClearHistoryTyped}
          onCancel={closeClearHistoryDialog}
          onConfirm={() => {
            void handleClearHistory();
          }}
        />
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

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Name</Text>
            <Text style={styles.sectionHint}>Update how your name appears in the app.</Text>

            <Controller
              control={nameControl}
              name="name"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="words"
                  autoCorrect={false}
                  error={nameErrors.name?.message}
                />
              )}
            />

            {nameError ? <Text style={styles.error}>{nameError}</Text> : null}
            {nameSuccess ? <Text style={styles.success}>{nameSuccess}</Text> : null}

            <Button
              title="Save name"
              loading={isSavingName}
              onPress={() => {
                void handleNameSubmit(onSaveName)();
              }}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              {hasPassword ? 'Change password' : 'Set password'}
            </Text>
            <Text style={styles.sectionHint}>
              {hasPassword
                ? 'Enter your current password, then choose a new one.'
                : 'Add a password so you can also sign in with email.'}
            </Text>

            {hasPassword ? (
              <>
                <Controller
                  control={changePasswordControl}
                  name="currentPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Current password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="password"
                      autoComplete="password"
                      error={changePasswordErrors.currentPassword?.message}
                    />
                  )}
                />
                <Controller
                  control={changePasswordControl}
                  name="newPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="New password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="newPassword"
                      autoComplete="password-new"
                      error={changePasswordErrors.newPassword?.message}
                    />
                  )}
                />
                <Controller
                  control={changePasswordControl}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Confirm new password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="newPassword"
                      autoComplete="password-new"
                      error={changePasswordErrors.confirmPassword?.message}
                    />
                  )}
                />
              </>
            ) : (
              <>
                <Controller
                  control={setPasswordControl}
                  name="newPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="New password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="newPassword"
                      autoComplete="password-new"
                      error={setPasswordErrors.newPassword?.message}
                    />
                  )}
                />
                <Controller
                  control={setPasswordControl}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      label="Confirm new password"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      secureTextEntry
                      textContentType="newPassword"
                      autoComplete="password-new"
                      error={setPasswordErrors.confirmPassword?.message}
                    />
                  )}
                />
              </>
            )}

            {passwordError ? <Text style={styles.error}>{passwordError}</Text> : null}
            {passwordSuccess ? (
              <Text style={styles.success}>{passwordSuccess}</Text>
            ) : null}

            <Button
              title={hasPassword ? 'Update password' : 'Set password'}
              loading={isSavingPassword}
              onPress={() => {
                if (hasPassword) {
                  void handleChangePasswordSubmit(onChangePassword)();
                } else {
                  void handleSetPasswordSubmit(onSetPassword)();
                }
              }}
            />
          </View>

          <View style={styles.dangerSection}>
            <Text style={styles.sectionTitle}>Danger zone</Text>
            <Text style={styles.sectionHint}>
              These actions permanently delete data and cannot be undone.
            </Text>

            {clearHistorySuccess ? (
              <Text style={styles.success}>{clearHistorySuccess}</Text>
            ) : null}

            <Button
              title="Clear all history"
              variant="danger"
              onPress={() => {
                setClearHistorySuccess(null);
                setClearHistoryError(null);
                setClearHistoryTyped('');
                setClearHistoryOpen(true);
              }}
            />
            <Button
              title="Delete account"
              variant="danger"
              onPress={() => {
                setDeleteAccountError(null);
                setDeleteAccountPassword('');
                setDeleteAccountTyped('');
                setDeleteAccountOpen(true);
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <DangerConfirmDialog
        visible={clearHistoryOpen}
        title="Clear all history?"
        message="This permanently deletes every transaction in your account. Categories stay. This cannot be undone."
        confirmLabel="Clear history"
        loading={clearHistoryMutation.isPending}
        errorMessage={clearHistoryError}
        confirmationPhrase="DELETE"
        typedValue={clearHistoryTyped}
        onTypedValueChange={setClearHistoryTyped}
        onCancel={closeClearHistoryDialog}
        onConfirm={() => {
          void handleClearHistory();
        }}
      />

      <DangerConfirmDialog
        visible={deleteAccountOpen}
        title="Delete account?"
        message={
          hasPassword
            ? 'This permanently deletes your account, categories, and transaction history. Enter your current password to continue.'
            : 'This permanently deletes your account, categories, and transaction history. Type DELETE to continue.'
        }
        confirmLabel="Delete account"
        loading={isDeletingAccount}
        errorMessage={deleteAccountError}
        passwordLabel={hasPassword ? 'Current password' : undefined}
        passwordValue={deleteAccountPassword}
        onPasswordChange={hasPassword ? setDeleteAccountPassword : undefined}
        confirmationPhrase={hasPassword ? undefined : 'DELETE'}
        typedValue={deleteAccountTyped}
        onTypedValueChange={hasPassword ? undefined : setDeleteAccountTyped}
        onCancel={closeDeleteAccountDialog}
        onConfirm={() => {
          void handleDeleteAccount();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.page,
  },
  flex: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl,
    gap: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  section: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  dangerSection: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.expense,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.heading,
    fontSize: 18,
    color: colors.text,
  },
  sectionHint: {
    ...typography.body,
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  error: {
    fontSize: 14,
    color: colors.error,
  },
  success: {
    fontSize: 14,
    color: colors.income,
  },
});

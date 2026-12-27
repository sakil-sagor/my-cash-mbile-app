import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { colors } from '@/constants/theme';

interface DangerConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  errorMessage?: string | null;
  confirmationPhrase?: string;
  typedValue?: string;
  onTypedValueChange?: (value: string) => void;
  passwordLabel?: string;
  passwordValue?: string;
  onPasswordChange?: (value: string) => void;
  confirmDisabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DangerConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Delete',
  loading = false,
  errorMessage,
  confirmationPhrase,
  typedValue = '',
  onTypedValueChange,
  passwordLabel,
  passwordValue = '',
  onPasswordChange,
  confirmDisabled = false,
  onCancel,
  onConfirm,
}: DangerConfirmDialogProps) {
  const phraseMismatch = Boolean(
    confirmationPhrase && typedValue.trim() !== confirmationPhrase,
  );
  const passwordMissing = Boolean(passwordLabel && passwordValue.length === 0);
  const isConfirmDisabled =
    confirmDisabled || phraseMismatch || passwordMissing || loading;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View style={styles.dialog}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          {passwordLabel && onPasswordChange ? (
            <Input
              label={passwordLabel}
              value={passwordValue}
              onChangeText={onPasswordChange}
              secureTextEntry
              textContentType="password"
              autoComplete="password"
            />
          ) : null}

          {confirmationPhrase && onTypedValueChange ? (
            <Input
              label={`Type ${confirmationPhrase} to confirm`}
              value={typedValue}
              onChangeText={onTypedValueChange}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          ) : null}

          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

          <View style={styles.actions}>
            <View style={styles.actionFlex}>
              <Button title="Cancel" variant="secondary" onPress={onCancel} />
            </View>
            <View style={styles.actionFlex}>
              <Button
                title={confirmLabel}
                variant="danger"
                loading={loading}
                disabled={isConfirmDisabled}
                onPress={onConfirm}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.backdrop,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
  },
  error: {
    fontSize: 13,
    color: colors.error,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  actionFlex: {
    flex: 1,
  },
});

import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { colors } from '@/constants/theme';
import type { TransactionDto } from '@/types/api.types';
import { useFormatMoney } from '@/utils/money.util';

interface DeleteTransactionDialogProps {
  visible: boolean;
  transaction: TransactionDto | null;
  loading?: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteTransactionDialog({
  visible,
  transaction,
  loading = false,
  errorMessage,
  onCancel,
  onConfirm,
}: DeleteTransactionDialogProps) {
  const { formatAmount } = useFormatMoney();
  const amountLabel = transaction ? formatAmount(transaction.amount) : '';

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
          <Text style={styles.title}>Delete transaction?</Text>
          <Text style={styles.message}>
            {transaction
              ? `This will permanently delete the ${amountLabel} transaction. This cannot be undone.`
              : 'This will permanently delete this transaction. This cannot be undone.'}
          </Text>
          {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
          <View style={styles.actions}>
            <View style={styles.actionFlex}>
              <Button title="Cancel" variant="secondary" onPress={onCancel} />
            </View>
            <View style={styles.actionFlex}>
              <Button
                title="Delete"
                variant="danger"
                loading={loading}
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

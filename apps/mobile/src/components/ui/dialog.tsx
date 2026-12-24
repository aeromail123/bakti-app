import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '@/constants/theme';

import { Button } from './button';
import { Text } from './text';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Meminta kepastian sebelum tindakan penting. */
export function ConfirmDialog({ visible, title, message, confirmLabel, danger, loading, onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <Pressable aria-hidden tabIndex={-1} style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View role="alertdialog" aria-label={title} style={styles.dialog}>
          <Text variant="subheading">{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <Button title={confirmLabel} variant={danger ? 'danger' : 'primary'} loading={loading} onPress={onConfirm} />
          <Button title="Batal" variant="secondary" disabled={loading} onPress={onCancel} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.overlay },
  dialog: {
    width: '100%',
    maxWidth: 400,
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.panel,
    backgroundColor: colors.white,
    boxShadow: shadows.raised,
  },
  message: { color: colors.textSecondary, marginBottom: spacing.sm },
});

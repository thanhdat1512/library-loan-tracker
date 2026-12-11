import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

// Alert.alert has no buttons on web, so we render our own dialog to behave the same everywhere.
export function ConfirmDialog(p: Props) {
  return (
    <Modal transparent visible={p.visible} animationType="fade" onRequestClose={p.onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.box} accessibilityViewIsModal>
          <Text style={styles.title}>{p.title}</Text>
          <Text style={styles.message}>{p.message}</Text>
          <View style={styles.row}>
            <Pressable style={[styles.btn, styles.btnGhost]} onPress={p.onCancel} accessibilityRole="button">
              <Text style={styles.ghostText}>{p.cancelLabel ?? 'Cancel'}</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, { backgroundColor: p.destructive ? colors.danger : colors.primary }]}
              onPress={p.onConfirm}
              accessibilityRole="button"
            >
              <Text style={styles.confirmText}>{p.confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,15,30,0.5)', justifyContent: 'center', padding: 20 },
  box: { backgroundColor: colors.card, borderRadius: 16, padding: 20, maxWidth: 420, width: '100%', alignSelf: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 8 },
  message: { fontSize: 15, color: colors.muted, marginBottom: 20, lineHeight: 21 },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' },
  btn: { minHeight: 44, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnGhost: { backgroundColor: '#EEF1F8' },
  ghostText: { color: colors.text, fontWeight: '700' },
  confirmText: { color: colors.primaryText, fontWeight: '700' },
});

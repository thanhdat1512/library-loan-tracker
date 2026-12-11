import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { BookWithStatus } from '../logic/loans';
import { colors } from '../theme';
import { formatDisplay } from '../utils/dates';
import { StatusBadge, statusLabel } from './StatusBadge';

export const BookRow = React.memo(function BookRow({
  item,
  onPress,
}: {
  item: BookWithStatus;
  onPress: (bookId: string) => void;
}) {
  const { book, status, loan, overdueBy } = item;
  return (
    <Pressable
      onPress={() => onPress(book.id)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityLabel={`${book.title} by ${book.author}. ${statusLabel(status, overdueBy)}`}
    >
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>{book.title}</Text>
        <Text style={styles.author} numberOfLines={1}>{book.author} · {book.category}</Text>
        {loan && (
          <Text style={styles.due} numberOfLines={1}>
            Due {formatDisplay(loan.dueOn)} · {loan.borrower}
          </Text>
        )}
      </View>
      <StatusBadge status={status} overdueBy={overdueBy} />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10,
    borderWidth: 1, borderColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 10,
    minHeight: 64,
  },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  author: { fontSize: 13, color: colors.muted, marginTop: 2 },
  due: { fontSize: 12, color: colors.muted, marginTop: 4 },
});

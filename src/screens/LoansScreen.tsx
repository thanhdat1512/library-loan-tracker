import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { BOOKS } from '../data/books';
import { StatusBadge } from '../components/StatusBadge';
import { overdueDays } from '../logic/loans';
import { useLoans } from '../store/LoanContext';
import { colors } from '../theme';
import { formatDisplay } from '../utils/dates';

const TITLE_BY_ID = new Map(BOOKS.map((b) => [b.id, b.title]));

export function LoansScreen({ mode, onOpenBook }: { mode: 'active' | 'history'; onOpenBook: (bookId: string) => void }) {
  const { loans, today } = useLoans();

  const rows = useMemo(() => {
    if (mode === 'active') {
      // Most overdue first, then earliest due date.
      return loans
        .filter((l) => l.returnedOn === null)
        .slice()
        .sort((a, b) => a.dueOn.localeCompare(b.dueOn));
    }
    return loans
      .filter((l) => l.returnedOn !== null)
      .slice()
      .sort((a, b) => (b.returnedOn ?? '').localeCompare(a.returnedOn ?? ''));
  }, [loans, mode]);

  return (
    <FlatList
      data={rows}
      keyExtractor={(l) => l.id}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <Text style={styles.empty}>
          {mode === 'active' ? 'No active loans. Open a book to loan it.' : 'No returned books yet.'}
        </Text>
      }
      renderItem={({ item }) => {
        const late = overdueDays(item, today);
        const title = TITLE_BY_ID.get(item.bookId) ?? 'Unknown book';
        return (
          <Pressable
            style={styles.card}
            disabled={mode === 'history'}
            onPress={() => onOpenBook(item.bookId)}
            accessibilityRole={mode === 'active' ? 'button' : 'text'}
          >
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={2}>{title}</Text>
              <Text style={styles.meta}>{item.borrower}</Text>
              <Text style={styles.meta}>
                {mode === 'active'
                  ? `Loaned ${formatDisplay(item.loanedOn)} · Due ${formatDisplay(item.dueOn)}`
                  : `Loaned ${formatDisplay(item.loanedOn)} · Returned ${formatDisplay(item.returnedOn ?? item.loanedOn)}`}
              </Text>
            </View>
            {mode === 'active' && <StatusBadge status={late > 0 ? 'overdue' : 'onLoan'} overdueBy={late} />}
          </Pressable>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16 },
  card: {
    backgroundColor: colors.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1,
    borderColor: colors.border, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64,
  },
  info: { flex: 1, minWidth: 0 },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  meta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, fontSize: 15, paddingHorizontal: 20 },
});

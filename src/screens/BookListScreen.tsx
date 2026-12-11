import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BookRow } from '../components/BookRow';
import { BOOKS } from '../data/books';
import { withStatus } from '../logic/loans';
import { filterBooks } from '../logic/search';
import { useLoans } from '../store/LoanContext';
import { colors } from '../theme';
import type { StatusFilter } from '../types';

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'available', label: 'Available' },
  { key: 'onLoan', label: 'On loan' },
  { key: 'overdue', label: 'Overdue' },
];

export function BookListScreen({ onOpenBook }: { onOpenBook: (bookId: string) => void }) {
  const { loans, today } = useLoans();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('all');

  const items = useMemo(() => withStatus(BOOKS, loans, today), [loans, today]);
  const visible = useMemo(() => filterBooks(items, query, filter), [items, query, filter]);

  return (
    <View style={styles.flex}>
      <TextInput
        style={styles.search}
        value={query}
        onChangeText={setQuery}
        placeholder="Search title, author or category"
        clearButtonMode="while-editing"
        autoCorrect={false}
        accessibilityLabel="Search books"
      />
      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <Pressable
            key={f.key}
            onPress={() => setFilter(f.key)}
            style={[styles.chip, filter === f.key && styles.chipOn]}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === f.key }}
          >
            <Text style={[styles.chipText, filter === f.key && styles.chipTextOn]}>{f.label}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        data={visible}
        keyExtractor={(it) => it.book.id}
        renderItem={({ item }) => <BookRow item={item} onPress={onOpenBook} />}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={<Text style={styles.count}>{visible.length} of {BOOKS.length} books</Text>}
        ListEmptyComponent={<Text style={styles.empty}>No books match your search.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  search: {
    margin: 16, marginBottom: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    paddingHorizontal: 14, minHeight: 46, fontSize: 16, backgroundColor: colors.card, color: colors.text,
  },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, marginBottom: 6 },
  chip: { paddingHorizontal: 14, minHeight: 38, justifyContent: 'center', borderRadius: 999, backgroundColor: '#E8EBF4' },
  chipOn: { backgroundColor: colors.primary },
  chipText: { color: colors.text, fontWeight: '600', fontSize: 14 },
  chipTextOn: { color: colors.primaryText },
  list: { padding: 16, paddingTop: 8 },
  count: { color: colors.muted, fontSize: 12, marginBottom: 8 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: 40, fontSize: 15 },
});

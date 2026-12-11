import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LoanSheet } from './src/components/LoanSheet';
import { BOOKS } from './src/data/books';
import { findActiveLoan } from './src/logic/loans';
import { BookListScreen } from './src/screens/BookListScreen';
import { LoansScreen } from './src/screens/LoansScreen';
import { LoanProvider, useLoans } from './src/store/LoanContext';
import { colors } from './src/theme';
import { todayStr } from './src/utils/dates';

type Tab = 'books' | 'active' | 'history';
const TABS: { key: Tab; label: string }[] = [
  { key: 'books', label: 'Books' },
  { key: 'active', label: 'Active loans' },
  { key: 'history', label: 'History' },
];

function Shell() {
  const insets = useSafeAreaInsets();
  const { loans, hydrated, saveError, today, borrowBook, giveBack } = useLoans();
  const [tab, setTab] = useState<Tab>('books');
  const [openId, setOpenId] = useState<string | null>(null);

  const book = BOOKS.find((b) => b.id === openId) ?? null;
  const activeCount = loans.filter((l) => l.returnedOn === null).length;
  const close = useCallback(() => setOpenId(null), []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.h1}>Riverside Library</Text>
        <Text style={styles.h2}>Loan tracker · offline</Text>
      </View>
      {saveError && <Text style={styles.banner}>{saveError}</Text>}

      <View style={styles.body}>
        {!hydrated ? (
          <ActivityIndicator style={{ marginTop: 60 }} color={colors.primary} />
        ) : tab === 'books' ? (
          <BookListScreen onOpenBook={setOpenId} />
        ) : (
          <LoansScreen mode={tab === 'active' ? 'active' : 'history'} onOpenBook={setOpenId} />
        )}
      </View>

      <View style={[styles.tabs, { paddingBottom: Math.max(insets.bottom, 6) }]}>
        {TABS.map((t) => (
          <Pressable key={t.key} style={styles.tab} onPress={() => setTab(t.key)} accessibilityRole="tab"
            accessibilityState={{ selected: tab === t.key }}>
            <Text style={[styles.tabText, tab === t.key && styles.tabTextOn]}>
              {t.label}{t.key === 'active' && activeCount > 0 ? ` (${activeCount})` : ''}
            </Text>
          </Pressable>
        ))}
      </View>

      <LoanSheet
        book={book}
        activeLoan={book ? findActiveLoan(loans, book.id) : undefined}
        loans={loans}
        today={today}
        onClose={close}
        onBorrow={(id, name, due) => {
          const r = borrowBook(id, name, due);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
        onReturn={(id) => {
          const r = giveBack(id);
          return r.ok ? { ok: true } : { ok: false, error: r.error };
        }}
      />
    </View>
  );
}

export default function App() {
  const [today, setToday] = useState(todayStr());

  // Refresh "today" when the app returns to the foreground so overdue status stays correct overnight.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setToday(todayStr());
    });
    const timer = setInterval(() => setToday(todayStr()), 60_000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);

  return (
    <SafeAreaProvider>
      <LoanProvider today={today}>
        <Shell />
      </LoanProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colors.card, borderBottomWidth: 1, borderBottomColor: colors.border },
  h1: { fontSize: 20, fontWeight: '800', color: colors.text },
  h2: { fontSize: 12, color: colors.muted, marginTop: 2 },
  banner: { backgroundColor: colors.overdueBg, color: colors.overdue, padding: 8, textAlign: 'center', fontSize: 13 },
  body: { flex: 1, width: '100%', maxWidth: 720, alignSelf: 'center' },
  tabs: { flexDirection: 'row', backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  tabText: { fontSize: 13, color: colors.muted, fontWeight: '600', textAlign: 'center' },
  tabTextOn: { color: colors.primary, fontWeight: '800' },
});

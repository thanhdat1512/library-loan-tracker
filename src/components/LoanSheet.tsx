import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import type { Book, Loan } from '../types';
import { defaultDueDate, overdueDays, validateLoanInput } from '../logic/loans';
import { colors } from '../theme';
import { addDays, formatDisplay } from '../utils/dates';
import { ConfirmDialog } from './ConfirmDialog';
import { StatusBadge } from './StatusBadge';

type Props = {
  book: Book | null;
  activeLoan: Loan | undefined;
  loans: readonly Loan[];
  today: string;
  onClose: () => void;
  onBorrow: (bookId: string, borrower: string, dueOn: string) => { ok: boolean; error?: string };
  onReturn: (loanId: string) => { ok: boolean; error?: string };
};

const QUICK_DAYS = [7, 14, 30];

export function LoanSheet({ book, activeLoan, loans, today, onClose, onBorrow, onReturn }: Props) {
  const [borrower, setBorrower] = useState('');
  const [dueOn, setDueOn] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<'discard' | 'return' | null>(null);

  // Reset the form each time a different book is opened.
  useEffect(() => {
    setBorrower('');
    setDueOn(defaultDueDate(today));
    setError(null);
    setConfirm(null);
  }, [book?.id, today]);

  if (!book) return null;

  const dirty = borrower.trim() !== '' || dueOn !== defaultDueDate(today);
  const requestClose = () => (!activeLoan && dirty ? setConfirm('discard') : onClose());

  const submit = () => {
    // Validate first so we can show the precise reason; onBorrow re-validates before saving.
    const check = validateLoanInput(loans, book.id, borrower, dueOn, today);
    if (!check.ok) return setError(check.error);
    const res = onBorrow(book.id, borrower, dueOn);
    if (!res.ok) return setError(res.error ?? 'Could not save the loan.');
    onClose();
  };

  const doReturn = () => {
    if (!activeLoan) return;
    const res = onReturn(activeLoan.id);
    setConfirm(null);
    if (!res.ok) return setError(res.error ?? 'Could not return the book.');
    onClose();
  };

  const late = activeLoan ? overdueDays(activeLoan, today) : 0;
  const status = !activeLoan ? 'available' : late > 0 ? 'overdue' : 'onLoan';

  return (
    <Modal visible animationType="slide" transparent onRequestClose={requestClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.sheet}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
            <Text style={styles.title}>{book.title}</Text>
            <Text style={styles.sub}>{book.author} · {book.category}</Text>
            <View style={{ marginVertical: 10 }}>
              <StatusBadge status={status} overdueBy={late} />
            </View>

            {activeLoan ? (
              <View style={styles.infoBox}>
                <Text style={styles.line}>Borrower: <Text style={styles.bold}>{activeLoan.borrower}</Text></Text>
                <Text style={styles.line}>Loaned on: <Text style={styles.bold}>{formatDisplay(activeLoan.loanedOn)}</Text></Text>
                <Text style={styles.line}>Due: <Text style={styles.bold}>{formatDisplay(activeLoan.dueOn)}</Text></Text>
                {late > 0 && <Text style={[styles.line, { color: colors.overdue }]}>Overdue by {late} {late === 1 ? 'day' : 'days'}</Text>}
              </View>
            ) : (
              <View>
                <Text style={styles.label}>Borrower name</Text>
                <TextInput
                  style={styles.input}
                  value={borrower}
                  onChangeText={(t) => { setBorrower(t); setError(null); }}
                  placeholder="e.g. Linh Tran"
                  maxLength={80}
                  autoCapitalize="words"
                  accessibilityLabel="Borrower name"
                />
                <Text style={styles.label}>Due date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.input}
                  value={dueOn}
                  onChangeText={(t) => { setDueOn(t); setError(null); }}
                  placeholder="2026-12-25"
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="numbers-and-punctuation"
                  maxLength={10}
                  accessibilityLabel="Due date"
                />
                <View style={styles.quickRow}>
                  {QUICK_DAYS.map((d) => (
                    <Pressable key={d} style={styles.chip} onPress={() => { setDueOn(addDays(today, d)); setError(null); }}>
                      <Text style={styles.chipText}>+{d} days</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            {error && <Text style={styles.error} accessibilityLiveRegion="polite">{error}</Text>}

            <View style={styles.actions}>
              <Pressable style={[styles.btn, styles.ghost]} onPress={requestClose} accessibilityRole="button">
                <Text style={styles.ghostText}>{activeLoan ? 'Close' : 'Cancel'}</Text>
              </Pressable>
              {activeLoan ? (
                <Pressable style={[styles.btn, styles.primary]} onPress={() => setConfirm('return')} accessibilityRole="button">
                  <Text style={styles.primaryText}>Return book</Text>
                </Pressable>
              ) : (
                <Pressable style={[styles.btn, styles.primary]} onPress={submit} accessibilityRole="button">
                  <Text style={styles.primaryText}>Loan book</Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={confirm === 'discard'}
        title="Discard this loan?"
        message="The details you entered will not be saved."
        confirmLabel="Discard"
        cancelLabel="Keep editing"
        destructive
        onCancel={() => setConfirm(null)}
        onConfirm={() => { setConfirm(null); onClose(); }}
      />
      <ConfirmDialog
        visible={confirm === 'return'}
        title="Return this book?"
        message={`Mark "${book.title}" as returned by ${activeLoan?.borrower ?? ''}.`}
        confirmLabel="Return"
        onCancel={() => setConfirm(null)}
        onConfirm={doReturn}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(10,15,30,0.5)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '92%',
    width: '100%', maxWidth: 560, alignSelf: 'center',
  },
  content: { padding: 20, paddingBottom: 28 },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  sub: { fontSize: 14, color: colors.muted, marginTop: 2 },
  infoBox: { backgroundColor: colors.bg, borderRadius: 12, padding: 14, gap: 4 },
  line: { fontSize: 15, color: colors.text },
  bold: { fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '700', color: colors.muted, marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingHorizontal: 12,
    minHeight: 46, fontSize: 16, color: colors.text, backgroundColor: '#FBFCFF',
  },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 12, minHeight: 36, justifyContent: 'center', borderRadius: 999, backgroundColor: '#E8EEFC' },
  chipText: { color: colors.primary, fontWeight: '700', fontSize: 13 },
  error: { color: colors.overdue, backgroundColor: colors.overdueBg, padding: 10, borderRadius: 8, marginTop: 14, fontSize: 14 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 20, flexWrap: 'wrap' },
  btn: { minHeight: 46, paddingHorizontal: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  ghost: { backgroundColor: '#EEF1F8' },
  ghostText: { color: colors.text, fontWeight: '700' },
  primary: { backgroundColor: colors.primary },
  primaryText: { color: colors.primaryText, fontWeight: '700' },
});

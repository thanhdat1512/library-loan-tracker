import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { BookStatus } from '../types';
import { colors } from '../theme';

const STYLE: Record<BookStatus, { fg: string; bg: string }> = {
  available: { fg: colors.available, bg: colors.availableBg },
  onLoan: { fg: colors.onLoan, bg: colors.onLoanBg },
  overdue: { fg: colors.overdue, bg: colors.overdueBg },
};

export function statusLabel(status: BookStatus, overdueBy: number): string {
  if (status === 'available') return 'Available';
  if (status === 'onLoan') return 'On loan';
  return `Overdue ${overdueBy} ${overdueBy === 1 ? 'day' : 'days'}`;
}

export function StatusBadge({ status, overdueBy }: { status: BookStatus; overdueBy: number }) {
  const s = STYLE[status];
  const label = statusLabel(status, overdueBy);
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]} accessibilityLabel={`Status: ${label}`}>
      <Text style={[styles.text, { color: s.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '700' },
});

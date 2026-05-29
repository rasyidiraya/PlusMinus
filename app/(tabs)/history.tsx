/**
 * app/(tabs)/history.tsx — Riwayat Transaksi (Chronological List)
 * ──────────────────────────────────────────────────────────────────
 * Tab "Riwayat" = daftar transaksi kronologis dengan search & filter.
 * Analytics/chart dipindah ke Statistics.
 */

import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import {
  MagnifyingGlass,
  XCircle,
  ArrowDownLeft,
  ArrowUpRight,
  Funnel,
} from 'phosphor-react-native';
import { dashboardAPI, transactionAPI } from '@/services/api';
import { formatCurrency, formatDate } from '@/constants/theme';
import { useCustomAlert } from '@/contexts/alert-context';
import { useTheme } from '@/contexts/theme-context';
import { getCategoryIcon, getCategoryColor } from '@/utils/icons';
import FloatingMascot from '@/components/floating-mascot';
import { useAuth } from '@/contexts/auth-context';

type Transaction = {
  id: number;
  type: 'plus' | 'minus';
  amount: string | number;
  note?: string;
  date: string;
  category?: { id: number; name: string; icon?: string };
};

type FilterType = 'all' | 'plus' | 'minus';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const { logout } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const { showAlert } = useCustomAlert();

  const fetchHistory = useCallback(async () => {
    try {
      const res = await dashboardAPI.get();
      setTransactions(res.data.history || []);
    } catch (error: any) {
      if (error.response?.status === 401) logout();
      else console.error('Gagal load history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [logout]);

  useFocusEffect(useCallback(() => { fetchHistory(); }, [fetchHistory]));

  // Filter + search
  const filtered = useMemo(() => {
    let result = transactions;
    // Type filter
    if (filterType !== 'all') {
      result = result.filter((t) => t.type === filterType);
    }
    // Search
    if (search.trim()) {
      const lower = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.note?.toLowerCase().includes(lower) ||
          t.category?.name.toLowerCase().includes(lower) ||
          formatCurrency(t.amount).toLowerCase().includes(lower)
      );
    }
    return result;
  }, [transactions, filterType, search]);

  // Summary totals
  const totalPlus = useMemo(
    () => filtered.filter((t) => t.type === 'plus').reduce((s, t) => s + parseFloat(String(t.amount)), 0),
    [filtered]
  );
  const totalMinus = useMemo(
    () => filtered.filter((t) => t.type === 'minus').reduce((s, t) => s + parseFloat(String(t.amount)), 0),
    [filtered]
  );

  // Delete handler
  const handleDelete = (id: number) => {
    showAlert({
      title: 'Hapus Transaksi',
      message: 'Yakin ingin menghapus transaksi ini?',
      type: 'danger',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await transactionAPI.delete(id);
              fetchHistory();
            } catch {
              showAlert({ title: 'Error', message: 'Gagal menghapus transaksi.', type: 'danger' });
            }
          },
        },
      ],
    });
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const renderItem = ({ item }: { item: Transaction }) => {
    const isPlus = item.type === 'plus';
    const color = isPlus ? colors.plus : colors.minus;
    const catColor = getCategoryColor(item.category?.name);
    const prefix = isPlus ? '+' : '-';

    return (
      <TouchableOpacity
        style={[styles.txCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
        activeOpacity={0.7}
        onLongPress={() => handleDelete(item.id)}
        delayLongPress={500}
      >
        <View style={{ position: 'relative' }}>
          <View style={[styles.txIcon, { backgroundColor: catColor }]}>
            {getCategoryIcon(item.category?.name, '#FFF', 20)}
          </View>
          {/* +/- badge */}
          <View style={[styles.typeBadge, { backgroundColor: isPlus ? colors.plus : colors.minus, borderColor: colors.surface }]}>
            <Text style={styles.typeBadgeText}>{isPlus ? '+' : '−'}</Text>
          </View>
        </View>
        <View style={styles.txInfo}>
          <Text style={[styles.txCategory, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.category?.name || (isPlus ? 'Pemasukan' : 'Pengeluaran')}
          </Text>
          {item.note ? (
            <Text style={[styles.txNote, { color: colors.textSecondary }]} numberOfLines={1}>{item.note}</Text>
          ) : null}
          <Text style={[styles.txDate, { color: colors.textMuted }]}>{formatDate(item.date)}</Text>
        </View>
        <View style={styles.txRight}>
          <Text style={[styles.txAmount, { color }]}>
            {prefix} {formatCurrency(item.amount)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Riwayat</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>{filtered.length} transaksi</Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <MagnifyingGlass size={18} color={colors.textMuted} weight="bold" />
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Cari transaksi..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <XCircle size={18} color={colors.textMuted} weight="fill" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Type Filter */}
      <View style={styles.filterRow}>
        {([
          { key: 'all' as FilterType, label: 'Semua' },
          { key: 'plus' as FilterType, label: 'Masuk' },
          { key: 'minus' as FilterType, label: 'Keluar' },
        ]).map((f) => {
          const active = filterType === f.key;
          return (
            <TouchableOpacity
              key={f.key}
              style={[
                styles.filterChip,
                { backgroundColor: colors.surface, borderColor: colors.border },
                active && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
              onPress={() => setFilterType(f.key)}
              activeOpacity={0.7}
            >
              <Text style={[styles.filterText, { color: colors.textMuted }, active && { color: '#FFF', fontWeight: '700' }]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Mini Summary */}
      <View style={styles.miniSummaryRow}>
        <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.miniIconBg, { backgroundColor: colors.plusBg }]}>
            <ArrowDownLeft size={16} color={colors.plus} weight="bold" />
          </View>
          <View>
            <Text style={[styles.miniLabel, { color: colors.textMuted }]}>Masuk</Text>
            <Text style={[styles.miniAmount, { color: colors.plus }]}>{formatCurrency(totalPlus)}</Text>
          </View>
        </View>
        <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.miniIconBg, { backgroundColor: colors.minusBg }]}>
            <ArrowUpRight size={16} color={colors.minus} weight="bold" />
          </View>
          <View>
            <Text style={[styles.miniLabel, { color: colors.textMuted }]}>Keluar</Text>
            <Text style={[styles.miniAmount, { color: colors.minus }]}>{formatCurrency(totalMinus)}</Text>
          </View>
        </View>
      </View>

      {/* Transaction List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchHistory(); }}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FloatingMascot width={140} height={140} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {search ? 'Tidak ada hasil' : 'Belum ada transaksi'}
            </Text>
            <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
              {search ? 'Coba kata kunci lain' : 'Tekan + untuk mulai mencatat'}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center', justifyContent: 'center',
  },

  // Header
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 8,
  },
  headerTitle: { fontSize: 24, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: 20, marginTop: 12, marginBottom: 10,
    borderRadius: 14, paddingHorizontal: 14, height: 46, borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14 },

  // Filter chips
  filterRow: {
    flexDirection: 'row', gap: 8,
    marginHorizontal: 20, marginBottom: 12,
  },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1,
  },
  filterText: { fontSize: 13, fontWeight: '500' },

  // Mini Summary
  miniSummaryRow: {
    flexDirection: 'row', gap: 12,
    marginHorizontal: 20, marginBottom: 16,
  },
  miniCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: 16, padding: 14, borderWidth: 1,
  },
  miniIconBg: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  miniLabel: { fontSize: 11, fontWeight: '500' },
  miniAmount: { fontSize: 14, fontWeight: '700', marginTop: 1 },

  // List
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },

  // Transaction Card
  txCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 16, padding: 14, marginBottom: 10, borderWidth: 1,
  },
  txIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  typeBadge: {
    position: 'absolute', bottom: -2, right: 8,
    width: 18, height: 18, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2,
  },
  typeBadgeText: {
    color: '#FFF', fontSize: 11, fontWeight: '800', lineHeight: 13,
  },
  txInfo: { flex: 1, marginRight: 8 },
  txCategory: { fontSize: 14, fontWeight: '600' },
  txNote: { fontSize: 12, marginTop: 2 },
  txDate: { fontSize: 11, marginTop: 3 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: 14, fontWeight: '700' },

  // Empty
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, fontWeight: '600', marginTop: 12 },
  emptyHint: { fontSize: 13, marginTop: 4 },
});

/**
 * app/add-transaction.tsx — Tambah Data (Premium Design)
 * ──────────────────────────────────────────────────────────
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { 
  X, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Notepad, 
  CalendarBlank, 
  CheckCircle,
} from 'phosphor-react-native';
import { transactionAPI, categoryAPI } from '@/services/api';
import { formatCurrency, formatDate } from '@/constants/theme';
import { useCustomAlert } from '@/contexts/alert-context';
import { useTheme } from '@/contexts/theme-context';
import { getCategoryIcon, getCategoryColor } from '@/utils/icons';

type CategoryItem = {
  id: number;
  name: string;
  type: string;
  icon?: string;
};

export default function AddTransactionScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const { showAlert } = useCustomAlert();
  
  const [type, setType] = useState<'plus' | 'minus'>('minus');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(null);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [catLoading, setCatLoading] = useState(false);

  const today = new Date().toISOString();
  const isPlus = type === 'plus';
  const activeColor = isPlus ? colors.plus : colors.minus;
  const activeBg = isPlus ? colors.plusBg : colors.minusBg;
  const activeGlow = isPlus ? colors.plusGlow : colors.minusGlow;

  // Success animation
  const [showSuccess, setShowSuccess] = useState(false);
  const successScale = useRef(new Animated.Value(0)).current;
  const successOpacity = useRef(new Animated.Value(0)).current;

  const formatNumber = (text: string): string => {
    const raw = text.replace(/[^0-9]/g, '');
    if (!raw) return '';
    return raw.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handleAmountChange = (text: string) => {
    setAmount(formatNumber(text));
  };

  const getRawAmount = (): number => {
    return parseFloat(amount.replace(/\./g, '')) || 0;
  };

  const fetchCategories = useCallback(async (txType: 'plus' | 'minus') => {
    setCatLoading(true);
    try {
      const res = await categoryAPI.getAll(txType);
      setCategories(res.data);
    } catch (err) {
      console.error('Gagal load categories:', err);
    } finally {
      setCatLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories(type);
    setSelectedCategory(null);
  }, [type, fetchCategories]);

  const handleSubmit = async () => {
    const numAmount = getRawAmount();
    if (!amount.trim() || numAmount <= 0) {
      showAlert({ title: 'Oops!', message: 'Masukkan nominal yang valid.', type: 'danger' });
      return;
    }

    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await transactionAPI.create({
        type,
        amount: numAmount,
        note: note.trim() || undefined,
        date: today,
        categoryId: selectedCategory?.id,
      });
      // Show success animation
      setShowSuccess(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Animated.parallel([
        Animated.spring(successScale, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }),
        Animated.timing(successOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
      ]).start();
      setTimeout(() => router.back(), 600);
    } catch (error: any) {
      showAlert({ title: 'Error', message: error.response?.data?.message || 'Gagal menyimpan.', type: 'danger' });
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.innerContent}>
        {/* ─── Top Bar ─── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.topBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <X size={20} color={colors.textPrimary} weight="bold" />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.textPrimary }]}>Tambah Data</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* ─── Type Toggle ─── */}
        <View style={[styles.toggleContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <TouchableOpacity
            style={[styles.toggleBtn, isPlus && { backgroundColor: activeBg }]}
            onPress={() => setType('plus')}
            activeOpacity={0.7}
          >
            <ArrowDownLeft size={18} color={isPlus ? colors.plus : colors.textMuted} weight={isPlus ? 'bold' : 'regular'} />
            <Text style={[styles.toggleText, { color: isPlus ? colors.plus : colors.textMuted }]}>Pemasukan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, !isPlus && { backgroundColor: activeBg }]}
            onPress={() => setType('minus')}
            activeOpacity={0.7}
          >
            <ArrowUpRight size={18} color={!isPlus ? colors.minus : colors.textMuted} weight={!isPlus ? 'bold' : 'regular'} />
            <Text style={[styles.toggleText, { color: !isPlus ? colors.minus : colors.textMuted }]}>Pengeluaran</Text>
          </TouchableOpacity>
        </View>

        {/* ─── Amount Input ─── */}
        <View style={[styles.amountCard, { backgroundColor: colors.surface, borderColor: activeColor + '40' }]}>
          <Text style={[styles.amountLabel, { color: colors.textMuted }]}>Nominal</Text>
          <View style={styles.amountRow}>
            <Text style={[styles.amountPrefix, { color: activeColor }]}>Rp</Text>
            <TextInput
              style={[styles.amountInput, { color: activeColor }]}
              placeholder="0"
              placeholderTextColor={colors.textMuted}
              value={amount}
              onChangeText={handleAmountChange}
              keyboardType="numeric"
              autoFocus
            />
          </View>
        </View>

        {/* ─── Category Picker ─── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Kategori</Text>
          {catLoading ? (
            <ActivityIndicator color={colors.primary} style={{ paddingVertical: 20 }} />
          ) : (
            <View style={styles.categoryGrid}>
              {categories.map((cat, idx) => {
                const isSelected = selectedCategory?.id === cat.id;
                const catColor = getCategoryColor(cat.name, idx);
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryItem,
                      { backgroundColor: colors.background, borderColor: colors.border },
                      isSelected && { backgroundColor: catColor + '20', borderColor: catColor },
                    ]}
                    onPress={() => setSelectedCategory(isSelected ? null : cat)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.catIconWrapper, { backgroundColor: catColor }]}>
                      {getCategoryIcon(cat.name, '#FFF', 16)}
                    </View>
                    <Text
                      style={[
                        styles.categoryName,
                        { color: colors.textPrimary },
                        isSelected && { color: catColor, fontWeight: '700' },
                      ]}
                      numberOfLines={1}
                    >
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* ─── Note ─── */}
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.inputIconBg, { backgroundColor: colors.primaryGlow }]}>
            <Notepad size={16} color={colors.textMuted} weight="duotone" />
          </View>
          <TextInput
            style={[styles.input, { color: colors.textPrimary }]}
            placeholder="Catatan (opsional)"
            placeholderTextColor={colors.textMuted}
            value={note}
            onChangeText={setNote}
            multiline
          />
        </View>

        {/* ─── Date ─── */}
        <View style={[styles.inputRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.inputIconBg, { backgroundColor: colors.primaryGlow }]}>
            <CalendarBlank size={16} color={colors.textMuted} weight="duotone" />
          </View>
          <Text style={[styles.dateText, { color: colors.textPrimary }]}>{formatDate(today)}</Text>
        </View>

        {/* ─── Submit ─── */}
        <TouchableOpacity
          style={[
            styles.submitBtn, 
            { backgroundColor: showSuccess ? '#10B981' : activeColor }, 
            loading && !showSuccess && { opacity: 0.6 }
          ]}
          onPress={handleSubmit}
          disabled={loading || showSuccess}
          activeOpacity={0.85}
        >
          {showSuccess ? (
            <Animated.View style={{ transform: [{ scale: successScale }], opacity: successOpacity, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <CheckCircle size={22} color={colors.white} weight="fill" />
              <Text style={styles.submitText}>Berhasil!</Text>
            </Animated.View>
          ) : loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <View style={styles.submitContent}>
              <CheckCircle size={20} color={colors.white} weight="fill" />
              <Text style={styles.submitText}>
                Simpan {isPlus ? 'Pemasukan' : 'Pengeluaran'}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, alignItems: 'center' },
  innerContent: { width: '100%', maxWidth: 480, padding: 20, ...(Platform.OS === 'web' ? { alignSelf: 'center' } : {}) },
  
  // Top Bar
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Platform.OS === 'web' ? 20 : 44, marginBottom: 24 },
  topBtn: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  topTitle: { fontSize: 17, fontWeight: '700' },

  // Toggle
  toggleContainer: { 
    flexDirection: 'row', borderRadius: 16, padding: 4, borderWidth: 1, marginBottom: 20, gap: 4 
  },
  toggleBtn: { 
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    gap: 8, paddingVertical: 12, borderRadius: 13 
  },
  toggleText: { fontSize: 14, fontWeight: '600' },

  // Amount
  amountCard: { 
    borderRadius: 22, paddingVertical: 20, paddingHorizontal: 22, borderWidth: 1.5, marginBottom: 20,
  },
  amountLabel: { fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  amountRow: { flexDirection: 'row', alignItems: 'center' },
  amountPrefix: { fontSize: 26, fontWeight: '700', marginRight: 8 },
  amountInput: { fontSize: 38, fontWeight: '800', flex: 1 },

  // Section Card
  sectionCard: { borderRadius: 20, padding: 16, borderWidth: 1, marginBottom: 14 },
  sectionLabel: { fontSize: 13, fontWeight: '600', marginBottom: 14 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryItem: { 
    flexDirection: 'row', alignItems: 'center', gap: 8, 
    paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1 
  },
  catIconWrapper: { 
    width: 28, height: 28, borderRadius: 8, 
    alignItems: 'center', justifyContent: 'center' 
  },
  categoryName: { fontSize: 13, fontWeight: '500' },

  // Input Rows
  inputRow: { 
    flexDirection: 'row', alignItems: 'center', borderRadius: 16, borderWidth: 1, 
    marginBottom: 12, paddingHorizontal: 14, minHeight: 52 
  },
  inputIconBg: { 
    width: 32, height: 32, borderRadius: 10, 
    alignItems: 'center', justifyContent: 'center', marginRight: 12 
  },
  input: { flex: 1, fontSize: 14, paddingVertical: 12 },
  dateText: { fontSize: 14, fontWeight: '500' },

  // Submit
  submitBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, 
    borderRadius: 28, height: 56, marginTop: 12,
    shadowColor: '#00D1D1', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 5 
  },
  submitContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

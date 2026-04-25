/**
 * app/add-transaction.tsx — Tambah Data (Modern & Konsisten)
 * ──────────────────────────────────────────────────────────────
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
import { getCategoryIcon } from '@/utils/icons';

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
        {/* ─── Top Bar ─── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={[styles.topBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <X size={22} color={colors.textPrimary} weight="bold" />
          </TouchableOpacity>
          <Text style={[styles.topTitle, { color: colors.textPrimary }]}>Tambah Data</Text>
          <View style={{ width: 44 }} />
        </View>

        {/* ─── Type Toggle ─── */}
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[
              styles.toggleBtn, 
              { backgroundColor: colors.surface, borderColor: colors.border },
              isPlus && { backgroundColor: colors.plusBg, borderColor: colors.plus }
            ]}
            onPress={() => setType('plus')}
          >
            <ArrowDownLeft size={20} color={isPlus ? colors.plus : colors.textMuted} weight={isPlus ? 'fill' : 'regular'} />
            <Text style={[styles.toggleText, { color: colors.textMuted }, isPlus && { color: colors.plus }]}>Pemasukan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.toggleBtn, 
              { backgroundColor: colors.surface, borderColor: colors.border },
              !isPlus && { backgroundColor: colors.minusBg, borderColor: colors.minus }
            ]}
            onPress={() => setType('minus')}
          >
            <ArrowUpRight size={20} color={!isPlus ? colors.minus : colors.textMuted} weight={!isPlus ? 'fill' : 'regular'} />
            <Text style={[styles.toggleText, { color: colors.textMuted }, !isPlus && { color: colors.minus }]}>Pengeluaran</Text>
          </TouchableOpacity>
        </View>

        {/* ─── Amount Input ─── */}
        <View style={[styles.amountCard, { backgroundColor: colors.surface, borderColor: activeColor }]}>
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

        {/* ─── Category Picker ─── */}
        <View style={[styles.sectionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Kategori</Text>
          {catLoading ? (
            <ActivityIndicator color={colors.primary} style={{ paddingVertical: 20 }} />
          ) : (
            <View style={styles.categoryGrid}>
              {categories.map((cat) => {
                const isSelected = selectedCategory?.id === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryItem,
                      { backgroundColor: colors.background, borderColor: colors.border },
                      isSelected && { backgroundColor: activeBg, borderColor: activeColor },
                    ]}
                    onPress={() => setSelectedCategory(isSelected ? null : cat)}
                  >
                    <View style={styles.catIconWrapper}>
                      {getCategoryIcon(cat.name, isSelected ? activeColor : colors.textPrimary, 20)}
                    </View>
                    <Text
                      style={[
                        styles.categoryName,
                        { color: colors.textPrimary },
                        isSelected && { color: activeColor, fontWeight: '700' },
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
          <View style={styles.inputIconBg}>
            <Notepad size={18} color={colors.textMuted} weight="duotone" />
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
          <View style={styles.inputIconBg}>
            <CalendarBlank size={18} color={colors.textMuted} weight="duotone" />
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
              <CheckCircle size={24} color={colors.white} weight="fill" />
              <Text style={styles.submitText}>Berhasil!</Text>
            </Animated.View>
          ) : loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <CheckCircle size={22} color={colors.white} weight="fill" />
              <Text style={styles.submitText}>
                Simpan {isPlus ? 'Pemasukan' : 'Pengeluaran'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 20 },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, marginBottom: 24 },
  topBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  topTitle: { fontSize: 17, fontWeight: '700' },
  toggleRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  toggleBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 14, borderWidth: 1.5 },
  toggleText: { fontSize: 14, fontWeight: '600' },
  amountCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 20, paddingVertical: 24, paddingHorizontal: 20, borderWidth: 1.5, marginBottom: 20 },
  amountPrefix: { fontSize: 26, fontWeight: '700', marginRight: 8 },
  amountInput: { fontSize: 40, fontWeight: '800', minWidth: 60, textAlign: 'center' },
  sectionCard: { borderRadius: 18, padding: 16, borderWidth: 1, marginBottom: 16 },
  sectionLabel: { fontSize: 14, fontWeight: '600', marginBottom: 14 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  categoryItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  catIconWrapper: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  categoryName: { fontSize: 13 },
  inputRow: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, borderWidth: 1, marginBottom: 12, paddingHorizontal: 14, minHeight: 52 },
  inputIconBg: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, paddingVertical: 12 },
  dateText: { fontSize: 14 },
  submitBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, height: 56, marginTop: 16 },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});

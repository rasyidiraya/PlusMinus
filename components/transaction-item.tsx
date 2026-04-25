/**
 * components/transaction-item.tsx
 * ────────────────────────────────
 */

import React, { useRef } from 'react';
import { View, Text, StyleSheet, Animated, Pressable } from 'react-native';
import { 
  ArrowDownLeft, 
  ArrowUpRight,
  Tag
} from 'phosphor-react-native';
import { formatCurrency, formatDate } from '@/constants/theme';
import { useTheme } from '@/contexts/theme-context';
import { getCategoryIcon } from '@/utils/icons';

type TransactionItemProps = {
  id?: number;
  type: 'plus' | 'minus';
  amount: number | string;
  note?: string;
  date: string;
  categoryName?: string;
  categoryIcon?: string;
};

export default function TransactionItem({
  type,
  amount,
  note,
  date,
  categoryName,
  categoryIcon,
}: TransactionItemProps) {
  const { colors } = useTheme();
  const isPlus = type === 'plus';
  const color = isPlus ? colors.plus : colors.minus;
  const bgColor = isPlus ? colors.plusBg : colors.minusBg;
  const prefix = isPlus ? '+' : '-';

  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn = () => {
    Animated.spring(scale, { toValue: 1.02, useNativeDriver: true }).start();
  };
  const onPressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  };

  const phosphorIcon = getCategoryIcon(categoryName, color, 22);

  return (
    <Animated.View style={[styles.container, { transform: [{ scale }] }]}>
      <Pressable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[styles.innerContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={[styles.iconContainer, { backgroundColor: bgColor }]}>
          {phosphorIcon ? (
            phosphorIcon
          ) : (
            isPlus ? (
              <ArrowDownLeft size={22} color={color} weight="duotone" />
            ) : (
              <ArrowUpRight size={22} color={color} weight="duotone" />
            )
          )}
        </View>
        <View style={styles.info}>
          <Text style={[styles.categoryName, { color: colors.textPrimary }]} numberOfLines={1}>
            {categoryName || (isPlus ? 'Pemasukan' : 'Pengeluaran')}
          </Text>
          {note ? <Text style={[styles.note, { color: colors.textSecondary }]} numberOfLines={1}>{note}</Text> : null}
          <Text style={[styles.date, { color: colors.textMuted }]}>{formatDate(date)}</Text>
        </View>
        <Text style={[styles.amount, { color }]}>
          {prefix} {formatCurrency(amount)}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 8 },
  innerContainer: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, borderWidth: 1 },
  iconContainer: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  info: { flex: 1, marginRight: 8 },
  categoryName: { fontSize: 14, fontWeight: '600' },
  note: { fontSize: 12, marginTop: 2 },
  date: { fontSize: 11, marginTop: 3 },
  amount: { fontSize: 14, fontWeight: '700' },
});

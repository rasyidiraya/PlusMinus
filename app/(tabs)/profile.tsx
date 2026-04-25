/**
 * app/(tabs)/profile.tsx
 */

import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/auth-context';
import { profileAPI } from '@/services/api';
import { AppColors } from '@/constants/theme';
import { useCustomAlert } from '@/contexts/alert-context';
import { useTheme } from '@/contexts/theme-context';
import { 
  Moon, Sun, ChartBar, SignOut, Trash, 
  Star, ArrowsLeftRight, Tag, CaretRight, GoogleLogo 
} from 'phosphor-react-native';

type ProfileData = {
  id: number;
  name: string;
  email: string;
  avatar?: string;
  googleId?: string;
  createdAt: string;
  totalTransactions: number;
  totalCategories: number;
};

export default function ProfileScreen() {
  const router = useRouter();
  const { logout } = useAuth();
  const { showAlert } = useCustomAlert();
  const { colors, isDark, toggleTheme } = useTheme();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await profileAPI.get();
      setProfile(res.data);
    } catch (error) {
      console.error('Gagal load profil:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchProfile(); }, [fetchProfile]));

  const handleLogout = () => {
    showAlert({
      title: 'Logout',
      message: 'Yakin ingin keluar dari akun kamu?',
      type: 'info',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        { text: 'Keluar', style: 'destructive', onPress: logout }
      ]
    });
  };

  const handleDeleteAccount = async () => {
    showAlert({
      title: 'Hapus Akun',
      message: 'PERINGATAN: Semua data akan dihapus PERMANEN.\n\nYakin ingin menghapus akun?',
      type: 'danger',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Lanjutkan',
          style: 'destructive',
          onPress: () => {
            setTimeout(() => {
              showAlert({
                title: 'Konfirmasi Terakhir',
                message: 'Ini TIDAK bisa dibatalkan. Hapus akun selamanya?',
                type: 'danger',
                buttons: [
                  { text: 'Batal', style: 'cancel' },
                  {
                    text: 'Hapus Permanen',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await profileAPI.deleteAccount();
                        showAlert({
                          title: 'Berhasil',
                          message: 'Akun berhasil dihapus.',
                          type: 'success',
                          buttons: [{ text: 'OK', onPress: logout }]
                        });
                      } catch (error: any) {
                        showAlert({
                          title: 'Error',
                          message: error.response?.data?.message || 'Gagal menghapus akun.',
                          type: 'danger'
                        });
                      }
                    }
                  }
                ]
              });
            }, 300);
          }
        }
      ]
    });
  };

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '-';

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />

      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profil</Text>
      </View>

      <View style={[styles.userCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>
            {(profile?.name || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.userName, { color: colors.textPrimary }]}>{profile?.name || 'User'}</Text>
        <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{profile?.email || '-'}</Text>

        {profile?.googleId && (
          <View style={[styles.googleBadge, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(234,67,53,0.08)' }]}>
            <GoogleLogo size={13} color={isDark ? colors.textMuted : '#EA4335'} weight="bold" />
            <Text style={[styles.googleBadgeText, { color: isDark ? colors.textMuted : '#EA4335' }]}>Terhubung dengan Google</Text>
          </View>
        )}

        <View style={[styles.memberBadge, { backgroundColor: colors.surfaceElevated }]}>
          <Star size={14} color={colors.accent} weight="fill" />
          <Text style={[styles.memberText, { color: colors.textSecondary }]}>Member sejak {memberSince}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.statIconBg, { backgroundColor: colors.plusBg }]}>
            <ArrowsLeftRight size={22} color={colors.plus} weight="duotone" />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>{profile?.totalTransactions || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Transaksi</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.statIconBg, { backgroundColor: colors.primary + '15' }]}>
            <Tag size={22} color={colors.primary} weight="duotone" />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>{profile?.totalCategories || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Kategori</Text>
        </View>
      </View>

      <View style={[styles.menuCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <TouchableOpacity style={styles.menuItem} onPress={toggleTheme}>
          <View style={[styles.menuIconBg, { backgroundColor: isDark ? colors.warning + '15' : colors.primary + '10' }]}>
            {isDark ? (
              <Sun size={20} color={colors.warning} weight="fill" />
            ) : (
              <Moon size={20} color={colors.primary} weight="fill" />
            )}
          </View>
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>
            Mode {isDark ? 'Terang' : 'Gelap'}
          </Text>
          <CaretRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />

        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(tabs)/statistics')}>
          <View style={[styles.menuIconBg, { backgroundColor: colors.accent + '15' }]}>
            <ChartBar size={20} color={colors.accent} weight="duotone" />
          </View>
          <Text style={[styles.menuLabel, { color: colors.textPrimary }]}>Statistik</Text>
          <CaretRight size={18} color={colors.textMuted} />
        </TouchableOpacity>

        <View style={[styles.menuDivider, { backgroundColor: colors.border }]} />

        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
          <View style={[styles.menuIconBg, { backgroundColor: colors.danger + '15' }]}>
            <SignOut size={20} color={colors.danger} weight="duotone" />
          </View>
          <Text style={[styles.menuLabel, { color: colors.danger }]}>Keluar</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </View>

      <View style={[styles.dangerCard, { backgroundColor: colors.surface, borderColor: colors.danger + '40' }]}>
        <Text style={[styles.dangerTitle, { color: colors.danger }]}>Zona Berbahaya</Text>
        <Text style={[styles.dangerDesc, { color: colors.textSecondary }]}>
          Menghapus akun akan menghilangkan seluruh data secara permanen.
        </Text>
        <TouchableOpacity
          style={[styles.deleteBtn, { backgroundColor: colors.danger + '10', borderColor: colors.danger + '30' }]}
          onPress={handleDeleteAccount}
          activeOpacity={0.8}
        >
          <Trash size={18} color={colors.danger} weight="duotone" />
          <Text style={[styles.deleteBtnText, { color: colors.danger }]}>Hapus Akun Permanen</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.appInfo}>
        <Text style={[styles.appInfoText, { color: colors.textMuted }]}>PlusMinus v1.0.0</Text>
        <Text style={[styles.appInfoSub, { color: colors.textMuted }]}>Pencatatan Keuangan Pribadi</Text>
      </View>
    </ScrollView>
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
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  userCard: {
    alignItems: 'center', marginHorizontal: 20, marginBottom: 20,
    borderRadius: 22, paddingVertical: 28, borderWidth: 1,
  },
  avatar: {
    width: 72, height: 72, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  avatarText: { color: '#FFFFFF', fontSize: 30, fontWeight: '800' },
  userName: { fontSize: 20, fontWeight: '700' },
  userEmail: { fontSize: 14, marginTop: 4 },
  memberBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 14, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  memberText: { fontSize: 12, fontWeight: '500' },
  statsRow: { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginBottom: 20 },
  statCard: {
    flex: 1, alignItems: 'center', borderRadius: 18, paddingVertical: 20, borderWidth: 1,
  },
  statIconBg: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 4 },
  menuCard: {
    marginHorizontal: 20, marginBottom: 20,
    borderRadius: 18, borderWidth: 1, overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 18, paddingVertical: 16,
  },
  menuIconBg: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  menuDivider: { height: 1, marginHorizontal: 18 },
  googleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 10, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
  },
  googleBadgeText: { fontSize: 11, fontWeight: '600' },
  dangerCard: {
    marginHorizontal: 20, marginBottom: 20,
    borderRadius: 18, borderWidth: 1, padding: 18,
  },
  dangerTitle: { fontSize: 14, fontWeight: '700', marginBottom: 6 },
  dangerDesc: { fontSize: 12, lineHeight: 18, marginBottom: 14 },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderRadius: 12, paddingVertical: 12, borderWidth: 1,
  },
  deleteBtnText: { fontSize: 14, fontWeight: '700' },
  appInfo: { alignItems: 'center', paddingBottom: 40, paddingTop: 10 },
  appInfoText: { fontSize: 13, fontWeight: '600' },
  appInfoSub: { fontSize: 11, marginTop: 4 },
});

/**
 * app/(tabs)/profile.tsx — Profile (Premium Design)
 * ──────────────────────────────────────────────────
 */

import React, { useCallback, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, StatusBar, ActivityIndicator,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';
import { profileAPI } from '@/services/api';
import { useCustomAlert } from '@/contexts/alert-context';
import { useTheme } from '@/contexts/theme-context';
import { 
  Moon, Sun, ChartPieSlice, SignOut, Trash, 
  Star, ArrowsLeftRight, Tag, CaretRight, GoogleLogo,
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
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: () => {
            logout().catch((err) => console.error('Logout error:', err));
          },
        },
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

  const menuSections = [
    {
      title: 'Preferensi',
      items: [
        {
          icon: isDark ? Sun : Moon,
          iconColor: isDark ? colors.warning : colors.primary,
          iconBg: isDark ? colors.warning + '15' : colors.primary + '10',
          label: `Mode ${isDark ? 'Terang' : 'Gelap'}`,
          onPress: toggleTheme,
        },
      ],
    },
    {
      title: 'Fitur',
      items: [
        {
          icon: ChartPieSlice,
          iconColor: colors.accent,
          iconBg: colors.accentGlow,
          label: 'Statistik',
          onPress: () => router.push('/(tabs)/statistics'),
        },
      ],
    },
    {
      title: 'Akun',
      items: [
        {
          icon: SignOut,
          iconColor: colors.danger,
          iconBg: colors.danger + '12',
          label: 'Keluar',
          onPress: handleLogout,
          danger: true,
        },
      ],
    },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Profil</Text>
      </View>

      {/* User Card */}
      <View style={[styles.userCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>
            {(profile?.name || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={[styles.userName, { color: colors.textPrimary }]}>{profile?.name || 'User'}</Text>
        <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{profile?.email || '-'}</Text>

        {profile?.googleId && (
          <View style={[styles.googleBadge, { backgroundColor: colors.primaryGlow }]}>
            <GoogleLogo size={13} color={colors.primary} weight="bold" />
            <Text style={[styles.googleBadgeText, { color: colors.primary }]}>Google Connected</Text>
          </View>
        )}

        <View style={[styles.memberBadge, { backgroundColor: colors.surfaceElevated }]}>
          <Star size={14} color={colors.accent} weight="fill" />
          <Text style={[styles.memberText, { color: colors.textSecondary }]}>Member sejak {memberSince}</Text>
        </View>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.statIconBg, { backgroundColor: colors.plusBg }]}>
            <ArrowsLeftRight size={20} color={colors.plus} weight="duotone" />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>{profile?.totalTransactions || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Transaksi</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.statIconBg, { backgroundColor: colors.primaryGlow }]}>
            <Tag size={20} color={colors.primary} weight="duotone" />
          </View>
          <Text style={[styles.statValue, { color: colors.textPrimary }]}>{profile?.totalCategories || 0}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Kategori</Text>
        </View>
      </View>

      {/* Menu Sections */}
      {menuSections.map((section, sIdx) => (
        <View key={sIdx} style={styles.menuSection}>
          <Text style={[styles.menuSectionTitle, { color: colors.textMuted }]}>{section.title}</Text>
          <View style={[styles.menuCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {section.items.map((item, iIdx) => (
              <React.Fragment key={iIdx}>
                <TouchableOpacity style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
                  <View style={[styles.menuIconBg, { backgroundColor: item.iconBg }]}>
                    <item.icon size={20} color={item.iconColor} weight="fill" />
                  </View>
                  <Text style={[styles.menuLabel, { color: (item as any).danger ? colors.danger : colors.textPrimary }]}>
                    {item.label}
                  </Text>
                  <CaretRight size={16} color={colors.textMuted} />
                </TouchableOpacity>
                {iIdx < section.items.length - 1 && (
                  <View style={[styles.menuDivider, { backgroundColor: colors.borderLight }]} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      ))}

      {/* Danger Zone */}
      <View style={styles.menuSection}>
        <Text style={[styles.menuSectionTitle, { color: colors.danger }]}>Zona Berbahaya</Text>
        <View style={[styles.dangerCard, { backgroundColor: colors.surface, borderColor: colors.danger + '30' }]}>
          <Text style={[styles.dangerDesc, { color: colors.textSecondary }]}>
            Menghapus akun akan menghilangkan seluruh data secara permanen.
          </Text>
          <TouchableOpacity
            style={[styles.deleteBtn, { backgroundColor: colors.danger + '10', borderColor: colors.danger + '25' }]}
            onPress={handleDeleteAccount}
            activeOpacity={0.8}
          >
            <Trash size={18} color={colors.danger} weight="duotone" />
            <Text style={[styles.deleteBtnText, { color: colors.danger }]}>Hapus Akun Permanen</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={[styles.appInfoText, { color: colors.textMuted }]}>PlusMinus v{require('@/constants/config').APP_VERSION}</Text>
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
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  headerTitle: { fontSize: 24, fontWeight: '800' },

  // User Card
  userCard: {
    alignItems: 'center', marginHorizontal: 20, marginBottom: 16,
    borderRadius: 24, paddingVertical: 28, borderWidth: 1,
  },
  avatar: {
    width: 68, height: 68, borderRadius: 22,
    alignItems: 'center', justifyContent: 'center', marginBottom: 14,
  },
  avatarText: { color: '#FFFFFF', fontSize: 28, fontWeight: '800' },
  userName: { fontSize: 20, fontWeight: '700' },
  userEmail: { fontSize: 13, marginTop: 4 },
  googleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 10, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
  },
  googleBadgeText: { fontSize: 11, fontWeight: '700' },
  memberBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 12, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  memberText: { fontSize: 12, fontWeight: '500' },

  // Stats
  statsRow: { flexDirection: 'row', gap: 12, marginHorizontal: 20, marginBottom: 20 },
  statCard: {
    flex: 1, alignItems: 'center', borderRadius: 20, paddingVertical: 20, borderWidth: 1,
  },
  statIconBg: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, marginTop: 4 },

  // Menu Sections
  menuSection: { marginBottom: 16 },
  menuSectionTitle: { 
    fontSize: 12, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase',
    marginHorizontal: 20, marginBottom: 10 
  },
  menuCard: {
    marginHorizontal: 20,
    borderRadius: 18, borderWidth: 1, overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 15,
  },
  menuIconBg: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  menuLabel: { flex: 1, fontSize: 15, fontWeight: '600' },
  menuDivider: { height: 1, marginHorizontal: 16 },

  // Danger
  dangerCard: {
    marginHorizontal: 20,
    borderRadius: 18, borderWidth: 1, padding: 16,
  },
  dangerDesc: { fontSize: 12, lineHeight: 18, marginBottom: 14 },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderRadius: 12, paddingVertical: 12, borderWidth: 1,
  },
  deleteBtnText: { fontSize: 14, fontWeight: '700' },

  // App Info
  appInfo: { alignItems: 'center', paddingBottom: 120, paddingTop: 10 },
  appInfoText: { fontSize: 13, fontWeight: '600' },
  appInfoSub: { fontSize: 11, marginTop: 4 },
});

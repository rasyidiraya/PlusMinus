/**
 * app/index.tsx — WELCOME / LANDING (Premium Design)
 * ──────────────────────────────────────────────────────
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '@/contexts/theme-context';
import { ArrowRight, CurrencyCircleDollar, ChartLineUp, ShieldCheck } from 'phosphor-react-native';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const featureFade = useRef(new Animated.Value(0)).current;
  const featureSlide = useRef(new Animated.Value(30)).current;
  const btnFade = useRef(new Animated.Value(0)).current;
  const btnSlide = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(featureFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(featureSlide, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(btnFade, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(btnSlide, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  const features = [
    { icon: CurrencyCircleDollar, label: 'Catat Keuangan', desc: 'Pantau setiap rupiah' },
    { icon: ChartLineUp, label: 'Analisis Cerdas', desc: 'Statistik pengeluaran' },
    { icon: ShieldCheck, label: 'Data Aman', desc: 'Privasi terjaga' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style="light" />
      
      {/* Background Orbs */}
      <View pointerEvents="none" style={[styles.orbPrimary, { backgroundColor: colors.primary + '12' }]} />
      <View pointerEvents="none" style={[styles.orbSecondary, { backgroundColor: colors.primary + '08' }]} />
      <View pointerEvents="none" style={[styles.orbAccent, { backgroundColor: colors.accent + '06' }]} />

      <View style={styles.content}>
        {/* Hero Section */}
        <Animated.View style={[styles.hero, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={[styles.badge, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '25' }]}>
            <View style={[styles.badgeDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.badgeText, { color: colors.primary }]}>Personal Finance App</Text>
          </View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Kelola Keuangan{"\n"}Jadi Lebih{" "}
            <Text style={{ color: colors.primary }}>Mudah.</Text>
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Catat pemasukan & pengeluaran, lihat statistik, dan kendalikan finansialmu dalam satu aplikasi.
          </Text>
        </Animated.View>

        {/* Feature Pills */}
        <Animated.View style={[styles.featureRow, { opacity: featureFade, transform: [{ translateY: featureSlide }] }]}>
          {features.map((f, i) => (
            <View key={i} style={[styles.featurePill, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.featureIcon, { backgroundColor: colors.primaryGlow }]}>
                <f.icon size={18} color={colors.primary} weight="fill" />
              </View>
              <View>
                <Text style={[styles.featureLabel, { color: colors.textPrimary }]}>{f.label}</Text>
                <Text style={[styles.featureDesc, { color: colors.textMuted }]}>{f.desc}</Text>
              </View>
            </View>
          ))}
        </Animated.View>

        {/* CTA */}
        <Animated.View style={[styles.ctaSection, { opacity: btnFade, transform: [{ translateY: btnSlide }] }]}>
          <TouchableOpacity 
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/(auth)/login')}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryBtnText}>Mulai Sekarang</Text>
            <View style={[styles.btnArrow, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
              <ArrowRight size={18} color="#FFF" weight="bold" />
            </View>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
            <Text style={[styles.secondaryText, { color: colors.textSecondary }]}>
              Belum punya akun? <Text style={{ color: colors.primary, fontWeight: '700' }}>Daftar</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', maxWidth: 500, alignSelf: 'center' },
  
  // Background orbs
  orbPrimary: { position: 'absolute', top: -120, right: -80, width: 350, height: 350, borderRadius: 175 },
  orbSecondary: { position: 'absolute', bottom: 100, left: -100, width: 300, height: 300, borderRadius: 150 },
  orbAccent: { position: 'absolute', top: height * 0.35, left: width * 0.6, width: 200, height: 200, borderRadius: 100 },

  content: { flex: 1, padding: 28, justifyContent: 'flex-end', paddingBottom: 50 },
  
  // Hero
  hero: { marginBottom: 32 },
  badge: { 
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, 
    borderWidth: 1, gap: 8, marginBottom: 20,
  },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  title: { fontSize: 38, fontWeight: '800', lineHeight: 46, letterSpacing: -1.2, marginBottom: 16 },
  subtitle: { fontSize: 16, lineHeight: 24, fontWeight: '500', opacity: 0.85 },

  // Features
  featureRow: { gap: 10, marginBottom: 36 },
  featurePill: { 
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, borderWidth: 1 
  },
  featureIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  featureLabel: { fontSize: 14, fontWeight: '700' },
  featureDesc: { fontSize: 12, marginTop: 1 },

  // CTA
  ctaSection: { gap: 18, alignItems: 'center' },
  primaryBtn: {
    width: '100%', height: 60, borderRadius: 30,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12,
    shadowColor: '#00D1D1', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3, shadowRadius: 16, elevation: 8,
  },
  primaryBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  btnArrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { fontSize: 14, fontWeight: '500' },
});

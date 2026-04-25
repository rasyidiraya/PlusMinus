/**
 * app/(auth)/register.tsx
 * ────────────────────────
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  Animated,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppLogo from '@/components/app-logo';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { Image } from 'expo-image';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';
import { useCustomAlert } from '@/contexts/alert-context';
import FloatingMascot from '@/components/floating-mascot';

WebBrowser.maybeCompleteAuthSession();

// ─── Animated Wrapper ───────────────────────────────
function FadeSlide({ delay = 0, children, style }: any) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(25)).current;
  React.useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);
  return <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

const GOOGLE_WEB_CLIENT_ID = '261687263607-flcc958pjjk71pv5t3j0f2qjlsdj4dum.apps.googleusercontent.com';

export default function RegisterScreen() {
  const { colors, isDark } = useTheme();
  const { register, loginWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: GOOGLE_WEB_CLIENT_ID,
  });

  const { showAlert } = useCustomAlert();

  React.useEffect(() => {
    if (response?.type === 'success') {
      const accessToken = response.authentication?.accessToken;
      if (accessToken) handleGoogleResponse(accessToken);
    }
  }, [response]);

  const handleGoogleResponse = async (accessToken: string) => {
    setGoogleLoading(true);
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const googleUser = await res.json();
      await loginWithGoogle(accessToken, googleUser);
    } catch (error: any) {
      showAlert({ title: 'Error', message: 'Login Google gagal.', type: 'danger' });
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showAlert({ title: 'Oops!', message: 'Semua field wajib diisi.', type: 'danger' });
      return;
    }
    if (password.length < 6) {
      showAlert({ title: 'Oops!', message: 'Password minimal 6 karakter.', type: 'danger' });
      return;
    }
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Registrasi gagal. Coba lagi.';
      showAlert({ title: 'Registrasi Gagal', message, type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <StatusBar style={isDark ? "light" : "dark"} />
        
        <FadeSlide delay={100} style={styles.header}>
          <View style={[styles.logoContainer, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <AppLogo size={42} />
          </View>
          <Text style={[styles.appName, { color: colors.textPrimary }]}>
            <Text style={{ color: colors.plus, textShadowColor: colors.plus, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 }}>Plus</Text>
            <Text style={{ color: colors.minus, textShadowColor: colors.minus, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 }}>Minus</Text>
          </Text>
          <Text style={[styles.tagline, { color: colors.textSecondary }]}>Meowney Tracker</Text>
        </FadeSlide>

        <FadeSlide delay={200} style={styles.mascotContainer}>
          <FloatingMascot width={220} height={100} />
        </FadeSlide>

        <FadeSlide delay={300} style={[styles.form, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.formTitle, { color: colors.textPrimary }]}>Daftar Akun Baru</Text>

          <TouchableOpacity
            style={[styles.googleBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            onPress={() => promptAsync()}
            disabled={!request || googleLoading}
            activeOpacity={0.8}
          >
            {googleLoading ? (
              <ActivityIndicator color={colors.textPrimary} />
            ) : (
              <>
                <Ionicons name="logo-google" size={20} color={isDark ? colors.textSecondary : "#EA4335"} />
                <Text style={[styles.googleBtnText, { color: colors.textPrimary }]}>Daftar dengan Google</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.textMuted }]}>atau</Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
          </View>

          <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <Ionicons name="person-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              placeholder="Nama Lengkap"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
          </View>

          <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <Ionicons name="mail-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              placeholder="Email"
              placeholderTextColor={colors.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={[styles.inputWrapper, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { color: colors.textPrimary }]}
              placeholder="Password (min. 6 karakter)"
              placeholderTextColor={colors.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
              <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>Daftar</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textSecondary }]}>Sudah punya akun? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={[styles.footerLink, { color: colors.primary }]}>Masuk</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </FadeSlide>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 20 },
  mascotContainer: { alignItems: 'center', marginBottom: 20 },
  logoContainer: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    borderWidth: 1,
  },
  appName: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  tagline: { fontSize: 15, marginTop: 6 },
  form: { borderRadius: 20, padding: 24, borderWidth: 1 },
  formTitle: { fontSize: 20, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  googleBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    borderRadius: 14, height: 54, borderWidth: 1,
  },
  googleBtnText: { fontSize: 15, fontWeight: '600' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1 },
  dividerText: { fontSize: 13, marginHorizontal: 14, fontWeight: '500' },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, borderWidth: 1,
    marginBottom: 14, paddingHorizontal: 14, height: 54,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15 },
  eyeButton: { padding: 6 },
  button: { borderRadius: 14, height: 54, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 14 },
  footerLink: { fontSize: 14, fontWeight: '600' },
});

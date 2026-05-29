/**
 * app/(auth)/register.tsx — REGISTER (Premium Fintech Design)
 * ─────────────────────────────────────────────────────────────
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Platform,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { StatusBar } from 'expo-status-bar';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { useAuth } from '@/contexts/auth-context';
import { useTheme } from '@/contexts/theme-context';
import { useCustomAlert } from '@/contexts/alert-context';
import { GOOGLE_WEB_CLIENT_ID } from '@/constants/config';
import { User, Envelope, Lock, GoogleLogo, ArrowRight, UserPlus } from 'phosphor-react-native';

const { width: SCREEN_W } = Dimensions.get('window');

export default function RegisterScreen() {
  const { colors, isDark } = useTheme();
  const { register, loginWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const isProcessingToken = useRef(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Animations
  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(30)).current;
  const formFade = useRef(new Animated.Value(0)).current;
  const formSlide = useRef(new Animated.Value(30)).current;
  const footerFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.stagger(200, [
      Animated.parallel([
        Animated.timing(headerFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(headerSlide, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(formFade, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(formSlide, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]),
      Animated.timing(footerFade, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const redirectUri = React.useMemo(() => makeRedirectUri({ scheme: 'plusminus' }), []);
  const authConfig = React.useMemo(() => ({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    clientId: GOOGLE_WEB_CLIENT_ID,
    redirectUri,
  }), [redirectUri]);

  const [request, response, promptAsync] = Google.useAuthRequest(authConfig);

  const { showAlert } = useCustomAlert();

  React.useEffect(() => {
    if (isProcessingToken.current) return;

    if (Platform.OS === 'web') {
      const hash = window.location.hash || sessionStorage.getItem('google_hash') || '';
      if (hash && hash.includes('access_token=')) {
        const params = new URLSearchParams(hash.substring(1));
        const accessToken = params.get('access_token');
        if (accessToken) {
          isProcessingToken.current = true;
          sessionStorage.removeItem('google_hash');
          if (window.location.hash) {
            window.history.replaceState(null, "", window.location.pathname + window.location.search);
          }
          handleGoogleResponse(accessToken);
          return;
        }
      }
    }

    if (response?.type === 'success') {
      const accessToken = response.authentication?.accessToken;
      if (accessToken) {
        isProcessingToken.current = true;
        handleGoogleResponse(accessToken);
      }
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

  const handleGooglePress = async () => {
    if (Platform.OS === 'web') {
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_WEB_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=email%20profile`;
      window.location.href = authUrl;
    } else {
      try { await promptAsync(); } catch (e) { showAlert({ title: 'Oops', message: 'Gagal membuka login.', type: 'danger' }); }
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) return;
    setLoading(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (error: any) {
      showAlert({ title: 'Gagal', message: error.response?.data?.message || 'Gagal mendaftar.', type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    icon: React.ReactNode, 
    field: string, 
    placeholder: string, 
    value: string, 
    onChangeText: (t: string) => void,
    extra?: object
  ) => (
    <View style={[
      styles.inputGroup, 
      { backgroundColor: colors.surface, borderColor: focusedField === field ? colors.primary + '60' : colors.border },
      focusedField === field && { shadowColor: colors.primary, shadowOpacity: 0.1, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 3 }
    ]}>
      <View style={[styles.inputIcon, { backgroundColor: colors.primaryGlow }]}>
        {icon}
      </View>
      <TextInput
        style={[styles.input, { color: colors.textPrimary }]}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocusedField(field)}
        onBlur={() => setFocusedField(null)}
        {...extra}
      />
      {field === 'password' && (
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
          <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={18} color={colors.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View 
      style={[styles.container, { backgroundColor: colors.background }]} 
    >
      <StatusBar style="light" />
      
      {/* Background Orbs */}
      <View pointerEvents="none" style={[styles.orbTop, { backgroundColor: colors.primary + '10' }]} />
      <View pointerEvents="none" style={[styles.orbBottom, { backgroundColor: colors.accent + '06' }]} />

      <KeyboardAwareScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={20}
      >
        {/* Header */}
        <Animated.View style={[styles.header, { opacity: headerFade, transform: [{ translateY: headerSlide }] }]}>
          <View style={[styles.iconCircle, { backgroundColor: colors.primary + '12' }]}>
            <UserPlus size={32} color={colors.primary} weight="duotone" />
          </View>
          <Text style={[styles.labelText, { color: colors.textMuted }]}>Buat akun baru</Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Mulai perjalanan{"\n"}finansialmu
          </Text>
        </Animated.View>

        {/* Form */}
        <Animated.View style={[styles.form, { opacity: formFade, transform: [{ translateY: formSlide }] }]}>
          {renderInput(
            <User size={18} color={focusedField === 'name' ? colors.primary : colors.textSecondary} weight="duotone" />,
            'name', 'Nama lengkap', name, setName
          )}
          {renderInput(
            <Envelope size={18} color={focusedField === 'email' ? colors.primary : colors.textSecondary} weight="duotone" />,
            'email', 'Alamat email', email, setEmail,
            { autoCapitalize: 'none', keyboardType: 'email-address' }
          )}
          {renderInput(
            <Lock size={18} color={focusedField === 'password' ? colors.primary : colors.textSecondary} weight="duotone" />,
            'password', 'Password', password, setPassword,
            { secureTextEntry: !showPassword }
          )}

          {/* Register Button */}
          <TouchableOpacity
            style={[styles.registerBtn, { backgroundColor: colors.primary }]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? <ActivityIndicator color={colors.white} /> : (
              <View style={styles.btnContent}>
                <Text style={styles.registerBtnText}>Buat Akun</Text>
                <View style={[styles.btnArrow, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                  <ArrowRight size={18} color={colors.white} weight="bold" />
                </View>
              </View>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.textMuted }]}>atau</Text>
            <View style={[styles.line, { backgroundColor: colors.border }]} />
          </View>

          {/* Google Button */}
          <TouchableOpacity
            style={[styles.googleBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
            onPress={handleGooglePress}
            disabled={googleLoading}
            activeOpacity={0.8}
          >
            {googleLoading ? <ActivityIndicator color={colors.primary} /> : (
              <>
                <GoogleLogo size={22} color={isDark ? colors.textPrimary : '#EA4335'} weight="fill" />
                <Text style={[styles.googleBtnText, { color: colors.textPrimary }]}>Daftar dengan Google</Text>
              </>
            )}
          </TouchableOpacity>
        </Animated.View>

        {/* Footer */}
        <Animated.View style={[styles.footer, { opacity: footerFade }]}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>Sudah punya akun? </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity>
              <Text style={[styles.signInText, { color: colors.primary }]}>Masuk</Text>
            </TouchableOpacity>
          </Link>
        </Animated.View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', maxWidth: 500, alignSelf: 'center' },
  orbTop: { position: 'absolute', top: -100, left: -50, width: 280, height: 280, borderRadius: 140 },
  orbBottom: { position: 'absolute', bottom: -80, right: -60, width: 250, height: 250, borderRadius: 125 },
  scrollContent: { flexGrow: 1, padding: 28, paddingTop: 70, paddingBottom: 40 },
  
  // Header
  header: { marginBottom: 32 },
  iconCircle: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  labelText: { fontSize: 14, fontWeight: '600', letterSpacing: 0.5, marginBottom: 8, textTransform: 'uppercase' },
  title: { fontSize: 30, fontWeight: '800', lineHeight: 38, letterSpacing: -0.8 },

  // Form
  form: { gap: 14 },
  inputGroup: { 
    flexDirection: 'row', alignItems: 'center', height: 58, 
    borderRadius: 16, paddingHorizontal: 14, borderWidth: 1, gap: 12 
  },
  inputIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 15, fontWeight: '500' },
  eyeBtn: { padding: 4 },
  
  registerBtn: { 
    height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', marginTop: 6,
    shadowColor: '#00D1D1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16, elevation: 5 
  },
  btnContent: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  registerBtnText: { color: '#FFF', fontSize: 17, fontWeight: '700' },
  btnArrow: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },

  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginVertical: 6 },
  line: { flex: 1, height: 1 },
  dividerText: { fontSize: 13, fontWeight: '600' },

  googleBtn: { 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', 
    height: 58, borderRadius: 29, borderWidth: 1, gap: 12 
  },
  googleBtnText: { fontSize: 15, fontWeight: '600' },

  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 28 },
  footerText: { fontSize: 14, fontWeight: '500' },
  signInText: { fontSize: 14, fontWeight: '700' },
});

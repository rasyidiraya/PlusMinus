/**
 * contexts/auth-context.tsx
 * ─────────────────────────
 * Context Provider untuk autentikasi.
 * Support login manual (email/password) & Google Sign-In.
 */

import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import api, { authAPI, TokenStorage, profileAPI } from '@/services/api';

// ─── Types ───────────────────────────────────────────────────────
type User = {
  token: string;
  name?: string;
  email?: string;
  avatar?: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (accessToken: string, googleUser: any) => Promise<void>;
  logout: () => Promise<void>;
};

// ─── Context ─────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const useAuth = () => useContext(AuthContext);

// ─── Provider ────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Ref agar interceptor bisa akses logout terbaru tanpa re-register
  const logoutRef = useRef<() => Promise<void>>(async () => {});

  /** Logout — hapus token & reset state */
  const logout = async () => {
    await TokenStorage.remove();
    setUser(null);
  };

  // Simpan referensi logout ke ref agar bisa dipakai di interceptor
  useEffect(() => {
    logoutRef.current = logout;
  });

  // ─── Axios interceptor: auto-logout jika backend kembalikan 401 ───
  useEffect(() => {
    const interceptorId = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error?.response?.status === 401) {
          // Token expired / invalid — paksa logout
          await logoutRef.current();
        }
        return Promise.reject(error);
      }
    );
    // Cleanup interceptor saat unmount
    return () => api.interceptors.response.eject(interceptorId);
  }, []);

  // Cek token tersimpan saat app dibuka
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('access_token=')) {
      sessionStorage.setItem('google_hash', window.location.hash);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }

    const loadToken = async () => {
      try {
        const token = await TokenStorage.get();
        if (token) {
          setUser({ token });
          try {
            const res = await profileAPI.get();
            setUser({
              token,
              name: res.data.name,
              email: res.data.email,
              avatar: res.data.avatar,
            });
          } catch (profileErr: any) {
            // Token invalid / expired → hapus token, paksa login ulang
            if (profileErr?.response?.status === 401) {
              await TokenStorage.remove();
              setUser(null);
            }
            console.error('Gagal fetch profile saat startup:', profileErr);
          }
        }
      } catch (error) {
        console.error('Gagal load token:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadToken();
  }, []);

  /** Login manual: email + password */
  const login = async (email: string, password: string) => {
    const response = await authAPI.login(email, password);
    const { token, user: userData } = response.data;
    await TokenStorage.set(token);
    setUser({ token, name: userData?.name, email: userData?.email });
  };

  /** Register: daftar akun baru, lalu auto-login */
  const register = async (name: string, email: string, password: string) => {
    await authAPI.register(name, email, password);
    await login(email, password);
  };

  /** Login dengan Google: kirim info user ke backend */
  const loginWithGoogle = async (accessToken: string, googleUser: any) => {
    const response = await authAPI.googleLogin(accessToken, googleUser);
    const { token, user: userData } = response.data;
    await TokenStorage.set(token);
    setUser({
      token,
      name: userData?.name,
      email: userData?.email,
      avatar: userData?.avatar,
    });
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

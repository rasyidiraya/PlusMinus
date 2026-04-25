/**
 * contexts/auth-context.tsx
 * ─────────────────────────
 * Context Provider untuk autentikasi.
 * Support login manual (email/password) & Google Sign-In.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI, TokenStorage, profileAPI } from '@/services/api';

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

  // Cek token tersimpan saat app dibuka
  useEffect(() => {
    const loadToken = async () => {
      try {
        const token = await TokenStorage.get();
        if (token) {
          // Set token dulu agar interceptor bisa jalan
          setUser({ token });
          
          // Ambil data profile terbaru (nama, email, avatar)
          try {
            const res = await profileAPI.get();
            setUser({ 
              token, 
              name: res.data.name, 
              email: res.data.email, 
              avatar: res.data.avatar 
            });
          } catch (profileErr) {
            console.error('Gagal fetch profile saat startup:', profileErr);
            // Jika token invalid (401), TokenStorage akan di-handle interceptor atau manual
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

  /** Logout */
  const logout = async () => {
    await TokenStorage.remove();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

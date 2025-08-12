'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from './api';

type User = {
  id: number;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

    useEffect(() => {
      const checkAuthStatus = async () => {
        const token = localStorage.getItem('token');

        // Permitir acesso livre a /login e /register
        const isAuthPage = pathname === '/login' || pathname === '/register';

        if (!token) {
          setUser(null);
          setLoading(false);
          // só redireciona para login se NÃO estiver já no login ou register
          if (!isAuthPage) {
            router.push('/login');
          }
          return;
        }

        try {
    const res = await api.get('/auth/profile');
          setUser(res.data.user);
          // se o usuário já estiver logado e estiver no login ou register, vai pro dashboard
          if (isAuthPage) {
            router.push('/dashboard');
          }
        } catch (error) {
          console.error('Token inválido, removendo...', error);
          localStorage.removeItem('token');
          setUser(null);
          if (!isAuthPage) {
            router.push('/login');
          }
        }

        setLoading(false);
      };

      checkAuthStatus();
    }, [pathname, router]);

  const login = async (email: string, password: string) => {
    try {
      console.log('📤 Enviando para o backend:', { email, password });
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);

      const profileRes = await api.get('/auth/profile');
      setUser(profileRes.data.user);

      router.push('/dashboard');
    } catch (err) {
      console.error('Falha no login', err);
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string) => {
    try {
      const res = await api.post('/auth/register', { name, email, password });
      // Registro bem-sucedido, redireciona para login
      router.push('/login');
    } catch (err) {
      console.error('Falha no registro', err);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    router.push('/login');
  };

  const value = { user, loading, login, register, logout };

  if (loading) {
    return <div>Carregando...</div>;
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

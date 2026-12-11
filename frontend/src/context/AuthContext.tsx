import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { authApi } from '../services/api';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  switchRoleDemo: (role: UserRole) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Preset demo accounts for evaluation
const DEMO_ACCOUNTS: Record<UserRole, { email: string; pass: string }> = {
  citizen: { email: 'citizen@civicai.org', pass: 'Password123!' },
  municipal_authority: { email: 'officer@civicai.org', pass: 'Password123!' },
  government_official: { email: 'commissioner@civicai.org', pass: 'Password123!' },
  admin: { email: 'admin@civicai.org', pass: 'Password123!' },
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('civic_access_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('civic_access_token');
      if (savedToken) {
        try {
          const profile = await authApi.getProfile();
          setUser(profile);
          setToken(savedToken);
        } catch {
          // Token invalid
          localStorage.removeItem('civic_access_token');
          localStorage.removeItem('civic_refresh_token');
          setUser(null);
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await authApi.login({ email, password: pass });
      localStorage.setItem('civic_access_token', res.access_token);
      localStorage.setItem('civic_refresh_token', res.refresh_token);
      setToken(res.access_token);
      setUser(res.user);
    } finally {
      setIsLoading(false);
    }
  };

  const switchRoleDemo = async (targetRole: UserRole) => {
    const creds = DEMO_ACCOUNTS[targetRole];
    if (creds) {
      await login(creds.email, creds.pass);
    }
  };

  const logout = () => {
    localStorage.removeItem('civic_access_token');
    localStorage.removeItem('civic_refresh_token');
    setUser(null);
    setToken(null);
  };

  const activeRole: UserRole = user?.role || 'citizen';

  return (
    <AuthContext.Provider
      value={{
        user,
        role: activeRole,
        token,
        isAuthenticated: !!user,
        isLoading,
        login,
        switchRoleDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

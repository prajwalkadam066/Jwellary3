import React, { createContext, useContext, useEffect, useState } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  country?: string;
  profileImage?: string;
  provider: string;
  emailVerified: boolean;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (provider: 'google' | 'facebook') => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem('auth_token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      // Add JWT token if available
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const response = await fetch('/api/auth/user', {
        credentials: 'include',  // Still include for session-based auth
        headers
      });
      const data = await response.json();
      
      if (data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
        // Clear invalid token
        if (token) {
          localStorage.removeItem('auth_token');
        }
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      // Clear token on error
      localStorage.removeItem('auth_token');
    } finally {
      setIsLoading(false);
    }
  };

  const refreshUser = async () => {
    await checkAuthStatus();
  };

  const login = (provider: 'google' | 'facebook') => {
    window.location.href = `/api/auth/${provider}`;
  };

  const logout = async () => {
    try {
      // Clear JWT token
      localStorage.removeItem('auth_token');
      
      // Also call server logout for session-based auth
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      
      setUser(null);
      window.location.href = '/';
    } catch (error) {
      console.error('Logout failed:', error);
      // Even if server logout fails, clear local state
      setUser(null);
      localStorage.removeItem('auth_token');
      window.location.href = '/';
    }
  };

  useEffect(() => {
    checkAuthStatus();

    // Check for login success in URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('login') === 'success') {
      // Remove the parameter from URL
      window.history.replaceState({}, document.title, window.location.pathname);
      // Refresh auth status
      checkAuthStatus();
    }
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
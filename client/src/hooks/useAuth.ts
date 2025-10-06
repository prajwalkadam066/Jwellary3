import { useState, useEffect, createContext, useContext } from 'react';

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
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useAuthState() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  const login = async (email: string): Promise<boolean> => {
    try {
      setLoading(true);
      
      // Try to find existing user
      const response = await fetch(`/api/users/email/${encodeURIComponent(email)}`);
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        localStorage.setItem('userEmail', email);
        return true;
      } else if (response.status === 404) {
        // User doesn't exist, create new user
        const createResponse = await fetch('/api/users', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: email.split('@')[0], // Use email prefix as default name
            email: email,
          }),
        });

        if (createResponse.ok) {
          const createData = await createResponse.json();
          setUser(createData.user);
          localStorage.setItem('userEmail', email);
          return true;
        }
      }
      
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('userEmail');
  };

  const updateUser = async (userData: Partial<User>): Promise<void> => {
    if (!user) return;

    try {
      const response = await fetch(`/api/users/${user.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  // Auto-login on app load if user email is stored
  useEffect(() => {
    const storedEmail = localStorage.getItem('userEmail');
    if (storedEmail && !user) {
      login(storedEmail);
    }
  }, []);

  return {
    user,
    loading,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
  };
}

// Helper function to get user's full address
export function getFullAddress(user: User): string {
  const parts = [
    user.address,
    user.city,
    user.state,
    user.pincode,
    user.country
  ].filter(Boolean);
  
  return parts.join(', ');
}

// Helper function to auto-fill customer info from user
export function getCustomerInfoFromUser(user: User | null) {
  if (!user) {
    return {
      name: '',
      email: '',
      phone: '',
      address: '',
    };
  }

  return {
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    address: getFullAddress(user),
  };
}
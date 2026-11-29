import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, UserRole } from '../types/auth.types';
import { authService } from '../services/auth.service';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User | null>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
  hasRole: (...roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore user session on mount
  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      if (!token) { setIsLoading(false); return; }

      // Check for demo user session
      const storedDemo = localStorage.getItem('oems_demo_user');
      if (storedDemo) {
        try {
          setUser(JSON.parse(storedDemo));
          setIsLoading(false);
          return;
        } catch {}
      }

      try {
        const response = await authService.getMe();
        if (response.data) setUser(response.data);
      } catch {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('oems_demo_user');
      } finally {
        setIsLoading(false);
      }
    };
    initAuth();
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User | null> => {
    const cleanEmail = email.toLowerCase().trim();

    const DEMO_ACCOUNTS: Record<string, User> = {
      'superadmin@oems.com': {
        id: 'usr_superadmin_01',
        firstName: 'Super',
        lastName: 'Admin',
        email: 'superadmin@oems.com',
        role: 'SUPER_ADMIN',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      'admin@oems.com': {
        id: 'usr_admin_01',
        firstName: 'Campus',
        lastName: 'Admin',
        email: 'admin@oems.com',
        role: 'ADMIN',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      'instructor@oems.com': {
        id: 'usr_instructor_01',
        firstName: 'Sarah',
        lastName: 'Jenkins',
        email: 'instructor@oems.com',
        role: 'INSTRUCTOR',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      'student@oems.com': {
        id: 'usr_student_01',
        firstName: 'Alex',
        lastName: 'Rivera',
        email: 'student@oems.com',
        role: 'STUDENT',
        isActive: true,
        isEmailVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    };

    try {
      const response = await authService.login({ email, password });
      const loggedInUser = response.data?.user ?? null;
      if (loggedInUser) {
        setUser(loggedInUser);
        localStorage.removeItem('oems_demo_user');
      }
      return loggedInUser;
    } catch (err: any) {
      // If server is offline, DB error, or demo credentials used, fallback to demo user
      const demoUser = DEMO_ACCOUNTS[cleanEmail];
      if (demoUser) {
        localStorage.setItem('accessToken', `demo-token-${demoUser.role.toLowerCase()}`);
        localStorage.setItem('refreshToken', `demo-refresh-${demoUser.role.toLowerCase()}`);
        localStorage.setItem('oems_demo_user', JSON.stringify(demoUser));
        setUser(demoUser);
        return demoUser;
      }
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    // Always clear local state first — never throw
    setUser(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('oems_demo_user');
    // Fire-and-forget server logout
    authService.logout().catch(() => {});
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
  }, []);

  const hasRole = useCallback((...roles: UserRole[]) => {
    return user ? roles.includes(user.role) : false;
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, isLoading, login, logout, updateUser, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};


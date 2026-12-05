
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

export type AdminRole = 'super_admin' | 'admin';

export type AdminAccount = {
  userId: string;
  fullName: string;
  role: AdminRole;
  isActive: boolean;
};

type AuthContextType = {
  user: User | null;
  admin: AdminAccount | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext =
  createContext<AuthContextType | undefined>(
    undefined
  );

async function loadAdmin(
  userId: string
): Promise<AdminAccount | null> {
  const { data, error } = await supabase
    .from('admin_accounts')
    .select('user_id,full_name,role,is_active')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data || !data.is_active) {
    return null;
  }

  if (
    data.role !== 'admin' &&
    data.role !== 'super_admin'
  ) {
    return null;
  }

  return {
    userId: data.user_id,
    fullName: data.full_name,
    role: data.role,
    isActive: data.is_active,
  };
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [admin, setAdmin] =
    useState<AdminAccount | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const requestRef = useRef(0);
  const loginRef = useRef(false);

  useEffect(() => {
    let active = true;

    const synchronize = async (
      currentUser: User | null
    ) => {
      const requestId = ++requestRef.current;

      if (!active) {
        return;
      }

      if (!currentUser) {
        setUser(null);
        setAdmin(null);
        setIsLoading(false);
        return;
      }

      try {
        const account =
          await loadAdmin(currentUser.id);

        if (
          !active ||
          requestId !== requestRef.current
        ) {
          return;
        }

        setUser(account ? currentUser : null);
        setAdmin(account);
      } catch {
        if (
          active &&
          requestId === requestRef.current
        ) {
          setUser(null);
          setAdmin(null);
        }
      } finally {
        if (
          active &&
          requestId === requestRef.current
        ) {
          setIsLoading(false);
        }
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (loginRef.current) {
          return;
        }

        window.setTimeout(() => {
          if (active && !loginRef.current) {
            void synchronize(
              session?.user ?? null
            );
          }
        }, 0);
      }
    );

    const refresh = async () => {
      if (!active || loginRef.current) {
        return;
      }

      const { data, error } =
        await supabase.auth.getUser();

      if (active && !loginRef.current) {
        await synchronize(
          error ? null : data.user
        );
      }
    };

    const interval = window.setInterval(
      () => void refresh(),
      60000
    );

    const handleFocus = () => {
      void refresh();
    };

    window.addEventListener(
      'focus',
      handleFocus
    );

    return () => {
      active = false;
      requestRef.current += 1;
      subscription.unsubscribe();
      window.clearInterval(interval);
      window.removeEventListener(
        'focus',
        handleFocus
      );
    };
  }, []);

  const login = async (
    email: string,
    password: string
  ) => {
    if (loginRef.current) {
      return;
    }

    loginRef.current = true;
    requestRef.current += 1;

    setUser(null);
    setAdmin(null);
    setIsLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error || !data.user) {
        throw new Error('INVALID_CREDENTIALS');
      }

      const account =
        await loadAdmin(data.user.id);

      if (!account) {
        throw new Error('ADMIN_ACCESS_DENIED');
      }

      setUser(data.user);
      setAdmin(account);
    } catch (error) {
      await supabase.auth.signOut({
        scope: 'local',
      });

      setUser(null);
      setAdmin(null);

      throw error;
    } finally {
      loginRef.current = false;
      setIsLoading(false);
    }
  };

  const logout = async () => {
    requestRef.current += 1;

    setUser(null);
    setAdmin(null);

    const { error } =
      await supabase.auth.signOut({
        scope: 'local',
      });

    if (error) {
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        admin,
        isLoading,
        isAuthenticated:
          Boolean(user && admin?.isActive),
        isSuperAdmin:
          admin?.role === 'super_admin' &&
          admin.isActive,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
}

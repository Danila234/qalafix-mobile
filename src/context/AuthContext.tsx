import { deleteCurrentAccount } from '@/services/accountStorage';
import {
  getConfirmationRedirectUrl,
  getRecoveryRedirectUrl,
  handleAuthLink,
  parseAuthLink,
} from '@/services/authLinks';
import { getAvatarUrl, isAvatarPath, removeAvatar, uploadAvatar } from '@/services/avatarStorage';
import { supabase } from '@/services/supabase';
import type { Session } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

export interface User {
  id?: string;
  name: string;
  email: string;
  contactEmail?: string;
  phone?: string;
  avatarUri?: string;
  district?: string;
  appNotifications?: boolean;
  emailNotifications?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isRecoveringPassword: boolean;
  isRecoveryReady: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;
  verifyEmail: (
    email: string,
    code: string
  ) => Promise<void>;
  resetPassword: (
    email: string
  ) => Promise<void>;
  verifyRecoveryCode: (
    email: string,
    code: string
  ) => Promise<void>;
  resendConfirmation: (
    email: string
  ) => Promise<void>;
  beginPasswordRecovery: (
    url: string
  ) => Promise<void>;
  completePasswordRecovery: (
    password: string
  ) => Promise<void>;
  cancelPasswordRecovery: () => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  updateProfile: (
    data: Partial<User>
  ) => Promise<void>;
}

type RecoveryState = {
  userId: string | null;
  passwordChanged: boolean;
};

const RECOVERY_STORAGE_KEY =
  'qalafix_password_recovery_v1';

const EMAIL_OTP_LENGTH = 8;

const AuthContext = createContext<AuthContextType>(
  {} as AuthContextType
);

const getAvatarKey = (id: string) => {
  return `qalafix_avatar_${id}`;
};

const normalizeEmail = (email: string) => {
  return email.trim().toLowerCase();
};

const validateEmail = (email: string) => {
  if (!email) {
    throw new Error('EMPTY_EMAIL');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('INVALID_EMAIL');
  }
};

const validateOtp = (code: string) => {
  const normalizedCode = code.trim();

  if (!normalizedCode) {
    throw new Error(
      'EMPTY_VERIFICATION_CODE'
    );
  }

  if (
    normalizedCode.length !==
      EMAIL_OTP_LENGTH ||
    !/^\d+$/.test(normalizedCode)
  ) {
    throw new Error(
      'INVALID_VERIFICATION_CODE'
    );
  }

  return normalizedCode;
};

const loadProfile = async (
  session: Session
): Promise<User> => {
  const authUser = session.user;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', authUser.id)
    .single();

  if (error) {
    throw error;
  }

  let avatarPath = isAvatarPath(data.avatar_url, authUser.id)
    ? data.avatar_url
    : undefined;

  try {
    const localAvatar = await SecureStore.getItemAsync(getAvatarKey(authUser.id));
    if (localAvatar && !avatarPath && !data.avatar_url) {
      const uploaded = await uploadAvatar(localAvatar);
      if (!isAvatarPath(uploaded, authUser.id)) {
        throw new Error('ACCOUNT_CHANGED');
      }
      const { data: migrated, error: migrationError } = await supabase
        .from('profiles')
        .update({ avatar_url: uploaded })
        .eq('id', authUser.id)
        .is('avatar_url', null)
        .select('id')
        .maybeSingle();
      if (migrationError) throw migrationError;
      if (migrated) avatarPath = uploaded;
      else await removeAvatar(uploaded);
    }
    if (avatarPath) await SecureStore.deleteItemAsync(getAvatarKey(authUser.id));
  } catch (error) {
    console.warn('Ошибка переноса аватарки:', error);
  }

  const avatarUri = await getAvatarUrl(avatarPath);

  return {
    id: authUser.id,
    name: data.name ?? '',
    email: authUser.email ?? data.email ?? '',
    contactEmail:
      data.contact_email ??
      authUser.email ??
      '',
    phone: data.phone ?? '',
    district: data.district ?? '',
    avatarUri,
    appNotifications:
      data.app_notifications ?? true,
    emailNotifications:
      data.email_notifications ?? true,
  };
};

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] =
    useState<User | null>(null);

  const [session, setSession] =
    useState<Session | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [isInitialized, setIsInitialized] =
    useState(false);

  const [
    isRecoveringPassword,
    setIsRecoveringPassword,
  ] = useState(false);

  const [
    isRecoveryReady,
    setIsRecoveryReady,
  ] = useState(false);

  const sessionRef =
    useRef<Session | null>(null);

  const recoveryRef =
    useRef<RecoveryState | null>(null);

  const authOperationRef = useRef(false);

  const profileVersionRef = useRef(0);

  const initializedRef = useRef(false);

  const userId = session?.user.id;

  const applyRecoveryState = (
    state: RecoveryState | null
  ) => {
    recoveryRef.current = state;

    setIsRecoveringPassword(
      state !== null
    );

    setIsRecoveryReady(
      !!state?.userId &&
      state.userId ===
        sessionRef.current?.user.id &&
      !state.passwordChanged
    );

    if (state) {
      profileVersionRef.current += 1;

      setUser(null);
    }
  };

  const saveRecoveryState = async (
    state: RecoveryState
  ) => {
    await SecureStore.setItemAsync(
      RECOVERY_STORAGE_KEY,
      JSON.stringify(state)
    );

    applyRecoveryState(state);
  };

  const clearRecoveryState = async () => {
    await SecureStore.deleteItemAsync(
      RECOVERY_STORAGE_KEY
    );

    applyRecoveryState(null);
  };

  const assertInitialized = () => {
    if (!initializedRef.current) {
      throw new Error(
        'AUTH_NOT_INITIALIZED'
      );
    }
  };

  const startAuthOperation = () => {
    assertInitialized();

    if (authOperationRef.current) {
      throw new Error(
        'AUTH_OPERATION_IN_PROGRESS'
      );
    }

    authOperationRef.current = true;
  };

  const finishAuthOperation = () => {
    authOperationRef.current = false;
  };

  useEffect(() => {
    let active = true;

    let subscription:
      | { unsubscribe: () => void }
      | undefined;

    const initializeAuth = async () => {
      try {
        const storedRecovery =
          await SecureStore.getItemAsync(
            RECOVERY_STORAGE_KEY
          );

        if (!active) {
          return;
        }

        if (storedRecovery) {
          const parsed = JSON.parse(
            storedRecovery
          ) as RecoveryState;

          const validState =
            parsed !== null &&
            typeof parsed === 'object' &&
            (
              parsed.userId === null ||
              typeof parsed.userId === 'string'
            ) &&
            typeof parsed.passwordChanged ===
              'boolean';

          if (!validState) {
            throw new Error(
              'INVALID_RECOVERY_STATE'
            );
          }

          applyRecoveryState(parsed);
        }
      } catch (error) {
        if (!active) {
          return;
        }

        applyRecoveryState({
          userId: null,
          passwordChanged: false,
        });

        console.error(
          'Ошибка восстановления состояния авторизации:',
          error
        );
      }

      if (!active) {
        return;
      }

      const result =
        supabase.auth.onAuthStateChange(
          (event, nextSession) => {
            if (!active) {
              return;
            }

            const previousUserId =
              sessionRef.current?.user.id;

            const nextUserId =
              nextSession?.user.id;

            sessionRef.current = nextSession;

            if (
              previousUserId !== nextUserId ||
              event === 'INITIAL_SESSION'
            ) {
              profileVersionRef.current += 1;

              setUser(null);
            }

            if (
              event === 'PASSWORD_RECOVERY' &&
              !recoveryRef.current
            ) {
              const recoveryState: RecoveryState = {
                userId: null,
                passwordChanged: false,
              };

              applyRecoveryState(
                recoveryState
              );

              SecureStore.setItemAsync(
                RECOVERY_STORAGE_KEY,
                JSON.stringify(recoveryState)
              ).catch((error) => {
                console.error(
                  'Ошибка сохранения режима восстановления:',
                  error
                );
              });
            }

            setSession(nextSession);

            if (recoveryRef.current) {
              setUser(null);

              setIsRecoveryReady(
                !!nextSession &&
                recoveryRef.current.userId ===
                  nextSession.user.id &&
                !recoveryRef.current.passwordChanged
              );

              setIsLoading(false);
            } else if (!nextSession) {
              setUser(null);

              setIsLoading(false);
            } else if (
              previousUserId !== nextUserId ||
              event === 'INITIAL_SESSION'
            ) {
              setIsLoading(true);
            }

            if (event === 'INITIAL_SESSION') {
              initializedRef.current = true;

              setIsInitialized(true);
            }
          }
        );

      subscription =
        result.data.subscription;
    };

    initializeAuth();

    return () => {
      active = false;

      initializedRef.current = false;

      subscription?.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (isRecoveringPassword) {
      setUser(null);

      setIsLoading(false);

      return;
    }

    if (!userId) {
      setUser(null);

      setIsLoading(false);

      return;
    }

    let active = true;

    const version =
      ++profileVersionRef.current;

    const restoreProfile = async () => {
      const currentSession =
        sessionRef.current;

      if (!currentSession) {
        return;
      }

      try {
        const profile = await loadProfile(
          currentSession
        );

        if (
          active &&
          version ===
            profileVersionRef.current &&
          !recoveryRef.current &&
          sessionRef.current?.user.id === userId
        ) {
          setUser(profile);
        }
      } catch (error) {
        if (
          active &&
          version ===
            profileVersionRef.current
        ) {
          setUser(null);
        }

        console.error(
          'Ошибка загрузки профиля:',
          error
        );
      } finally {
        if (
          active &&
          version ===
            profileVersionRef.current
        ) {
          setIsLoading(false);
        }
      }
    };

    restoreProfile();

    return () => {
      active = false;
    };
  }, [
    userId,
    isInitialized,
    isRecoveringPassword,
  ]);

  const activateProfile = async (
    currentSession: Session
  ) => {
    const profile = await loadProfile(
      currentSession
    );

    if (
      recoveryRef.current ||
      sessionRef.current?.user.id !==
        currentSession.user.id
    ) {
      throw new Error(
        'SESSION_CHANGED'
      );
    }

    profileVersionRef.current += 1;

    setUser(profile);

    setIsLoading(false);
  };

  const login = async (
    email: string,
    password: string
  ) => {
    const normalizedEmail =
      normalizeEmail(email);

    if (!normalizedEmail || !password) {
      throw new Error('EMPTY_FIELDS');
    }

    validateEmail(normalizedEmail);

    if (recoveryRef.current) {
      throw new Error(
        'PASSWORD_RECOVERY_ACTIVE'
      );
    }

    startAuthOperation();

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

      if (error) {
        throw error;
      }

      if (!data.session) {
        throw new Error(
          'SESSION_NOT_CREATED'
        );
      }

      await activateProfile(
        data.session
      );
    } finally {
      finishAuthOperation();
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    const normalizedName = name.trim();

    const normalizedEmail =
      normalizeEmail(email);

    if (
      !normalizedName ||
      !normalizedEmail ||
      !password
    ) {
      throw new Error('EMPTY_FIELDS');
    }

    validateEmail(normalizedEmail);

    if (password.length < 8) {
      throw new Error(
        'PASSWORD_TOO_SHORT'
      );
    }

    if (recoveryRef.current) {
      throw new Error(
        'PASSWORD_RECOVERY_ACTIVE'
      );
    }

    startAuthOperation();

    try {
      const { data, error } =
        await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo:
              getConfirmationRedirectUrl(),
            data: {
              name: normalizedName,
            },
          },
        });

      if (error) {
        throw error;
      }

      if (!data.session) {
        throw new Error(
          'EMAIL_CONFIRMATION_REQUIRED'
        );
      }

      await activateProfile(
        data.session
      );
    } finally {
      finishAuthOperation();
    }
  };

  const verifyEmail = async (
    email: string,
    code: string
  ) => {
    const normalizedEmail =
      normalizeEmail(email);

    validateEmail(normalizedEmail);

    const normalizedCode =
      validateOtp(code);

    if (recoveryRef.current) {
      throw new Error(
        'PASSWORD_RECOVERY_ACTIVE'
      );
    }

    startAuthOperation();

    try {
      if (sessionRef.current) {
        throw new Error(
          'ALREADY_AUTHENTICATED'
        );
      }

      const { data, error } =
        await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: normalizedCode,
          type: 'email',
        });

      if (error) {
        throw error;
      }

      if (!data.session) {
        throw new Error(
          'SESSION_NOT_CREATED'
        );
      }

      await activateProfile(
        data.session
      );
    } finally {
      finishAuthOperation();
    }
  };

  const resetPassword = async (
    email: string
  ) => {
    const normalizedEmail =
      normalizeEmail(email);

    validateEmail(normalizedEmail);

    if (recoveryRef.current) {
      throw new Error(
        'PASSWORD_RECOVERY_ACTIVE'
      );
    }

    startAuthOperation();

    try {
      if (sessionRef.current) {
        throw new Error(
          'ALREADY_AUTHENTICATED'
        );
      }

      const { error } =
        await supabase.auth.resetPasswordForEmail(
          normalizedEmail,
          {
            redirectTo:
              getRecoveryRedirectUrl(),
          }
        );

      if (error) {
        throw error;
      }
    } finally {
      finishAuthOperation();
    }
  };

  const resendConfirmation = async (
    email: string
  ) => {
    const normalizedEmail =
      normalizeEmail(email);

    validateEmail(normalizedEmail);

    if (recoveryRef.current) {
      throw new Error(
        'PASSWORD_RECOVERY_ACTIVE'
      );
    }

    startAuthOperation();

    try {
      const { error } =
        await supabase.auth.resend({
          type: 'signup',
          email: normalizedEmail,
          options: {
            emailRedirectTo:
              getConfirmationRedirectUrl(),
          },
        });

      if (error) {
        throw error;
      }
    } finally {
      finishAuthOperation();
    }
  };

  const signOutAndClearRecovery = async (
    scope: 'local' | 'global'
  ) => {
    const { error } =
      await supabase.auth.signOut({
        scope,
      });

    if (error) {
      throw error;
    }

    sessionRef.current = null;

    profileVersionRef.current += 1;

    setSession(null);
    setUser(null);
    setIsLoading(false);

    await clearRecoveryState();
  };

  const verifyRecoveryCode = async (
    email: string,
    code: string
  ) => {
    const normalizedEmail =
      normalizeEmail(email);

    validateEmail(normalizedEmail);

    const normalizedCode =
      validateOtp(code);

    startAuthOperation();

    let recoveryStarted = false;

    try {
      if (sessionRef.current) {
        throw new Error(
          'ALREADY_AUTHENTICATED'
        );
      }

      if (recoveryRef.current) {
        throw new Error(
          'PASSWORD_RECOVERY_ACTIVE'
        );
      }

      await saveRecoveryState({
        userId: null,
        passwordChanged: false,
      });

      recoveryStarted = true;

      const { data, error } =
        await supabase.auth.verifyOtp({
          email: normalizedEmail,
          token: normalizedCode,
          type: 'recovery',
        });

      if (error) {
        throw error;
      }

      if (!data.session) {
        throw new Error(
          'SESSION_NOT_CREATED'
        );
      }

      const recoverySession =
        data.session;

      const currentSession =
        sessionRef.current as Session | null;

      if (
        currentSession?.user.id !==
        recoverySession.user.id
      ) {
        throw new Error(
          'SESSION_CHANGED'
        );
      }

      if (
        normalizeEmail(
          recoverySession.user.email ?? ''
        ) !== normalizedEmail
      ) {
        throw new Error(
          'INVALID_RECOVERY_SESSION'
        );
      }

      await saveRecoveryState({
        userId: recoverySession.user.id,
        passwordChanged: false,
      });

      setUser(null);

      setIsLoading(false);
    } catch (error) {
      if (recoveryStarted) {
        try {
          if (sessionRef.current) {
            await signOutAndClearRecovery(
              'local'
            );
          } else {
            await clearRecoveryState();

            setUser(null);

            setIsLoading(false);
          }
        } catch (cleanupError) {
          console.error(
            'Ошибка завершения неудачного восстановления:',
            cleanupError
          );

          throw new Error(
            'RECOVERY_CLEANUP_REQUIRED'
          );
        }
      }

      throw error;
    } finally {
      finishAuthOperation();
    }
  };

  const beginPasswordRecovery = async (
    url: string
  ) => {
    parseAuthLink(url, 'recovery');

    startAuthOperation();

    try {
      await saveRecoveryState({
        userId: null,
        passwordChanged: false,
      });

      const recoverySession =
        await handleAuthLink(
          url,
          'recovery'
        );

      if (
        sessionRef.current?.user.id !==
          recoverySession.user.id
      ) {
        throw new Error(
          'SESSION_CHANGED'
        );
      }

      await saveRecoveryState({
        userId: recoverySession.user.id,
        passwordChanged: false,
      });

      setUser(null);

      setIsLoading(false);
    } finally {
      finishAuthOperation();
    }
  };

  const completePasswordRecovery = async (
    password: string
  ) => {
    startAuthOperation();

    try {
      const recoveryState =
        recoveryRef.current;

      if (!recoveryState?.userId) {
        throw new Error(
          'RECOVERY_NOT_ACTIVE'
        );
      }

      if (recoveryState.passwordChanged) {
        await signOutAndClearRecovery(
          'global'
        );

        return;
      }

      if (password.length < 8) {
        throw new Error(
          'PASSWORD_TOO_SHORT'
        );
      }

      const {
        data: sessionData,
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        throw sessionError;
      }

      const currentSession =
        sessionData.session;

      if (
        !currentSession ||
        currentSession.user.id !==
          recoveryState.userId
      ) {
        throw new Error(
          'INVALID_RECOVERY_SESSION'
        );
      }

      const { error } =
        await supabase.auth.updateUser({
          password,
        });

      if (error) {
        throw error;
      }

      const completedState: RecoveryState = {
        userId: recoveryState.userId,
        passwordChanged: true,
      };

      applyRecoveryState(
        completedState
      );

      try {
        await saveRecoveryState(
          completedState
        );

        await signOutAndClearRecovery(
          'global'
        );
      } catch {
        throw new Error(
          'PASSWORD_CHANGED_SIGNOUT_REQUIRED'
        );
      }
    } finally {
      finishAuthOperation();
    }
  };

  const cancelPasswordRecovery =
    async () => {
      startAuthOperation();

      try {
        await signOutAndClearRecovery(
          recoveryRef.current?.passwordChanged
            ? 'global'
            : 'local'
        );
      } finally {
        finishAuthOperation();
      }
    };

  const updateProfile = async (
    data: Partial<User>
  ) => {
    startAuthOperation();
    try {
      const currentSession =
        sessionRef.current;

      if (
        !user ||
        !currentSession ||
        recoveryRef.current
      ) {
        throw new Error(
          'NOT_AUTHENTICATED'
        );
      }

      const id = currentSession.user.id;

      if (user.id !== id) {
        throw new Error(
          'SESSION_CHANGED'
        );
      }

      const updates: Record<
        string,
        string | boolean | null
      > = {};

      if (data.name !== undefined) {
        updates.name = data.name.trim();
      }

      if (data.contactEmail !== undefined) {
        updates.contact_email =
          data.contactEmail.trim();
      }

      if (data.phone !== undefined) {
        updates.phone = data.phone.trim();
      }

      if (data.district !== undefined) {
        updates.district = data.district;
      }

      if (
        data.appNotifications !== undefined
      ) {
        updates.app_notifications =
          data.appNotifications;
      }

      if (
        data.emailNotifications !== undefined
      ) {
        updates.email_notifications =
          data.emailNotifications;
      }

      const avatarChanged = Object.prototype.hasOwnProperty.call(data, 'avatarUri')
        && data.avatarUri !== user.avatarUri;
      let oldAvatar: string | undefined;
      let newAvatar: string | undefined;

      if (avatarChanged) {
        const { data: current, error } = await supabase
          .from('profiles').select('avatar_url').eq('id', id).single();
        if (error) throw error;
        oldAvatar = isAvatarPath(current.avatar_url, id) ? current.avatar_url : undefined;
        if (data.avatarUri) {
          newAvatar = await uploadAvatar(data.avatarUri);
          if (!isAvatarPath(newAvatar, id)) throw new Error('ACCOUNT_CHANGED');
        }
        updates.avatar_url = newAvatar ?? null;
      }

      if (sessionRef.current?.user.id !== id || recoveryRef.current) {
        throw new Error('SESSION_CHANGED');
      }

      if (Object.keys(updates).length > 0) {
        const { error } = await supabase
          .from('profiles').update(updates).eq('id', id).select('id').single();
        if (error) throw error;
      }

      if (avatarChanged) {
        try {
          await SecureStore.deleteItemAsync(getAvatarKey(id));
          if (oldAvatar && oldAvatar !== newAvatar && sessionRef.current?.user.id === id) {
            const { data: current, error } = await supabase
              .from('profiles').select('avatar_url').eq('id', id).single();
            if (!error && current.avatar_url !== oldAvatar) await removeAvatar(oldAvatar);
          }
        } catch (error) {
          console.warn('Ошибка очистки аватарки:', error);
        }
      }

      const profile = await loadProfile(
        currentSession
      );

      if (
        !recoveryRef.current &&
        sessionRef.current?.user.id === id
      ) {
        profileVersionRef.current += 1;

        setUser(profile);

        setIsLoading(false);
      }
    } finally {
      finishAuthOperation();
    }
  };

  const deleteAccount = async (password: string) => {
    startAuthOperation();

    try {
      const id = sessionRef.current?.user.id;
      if (!id || user?.id !== id || recoveryRef.current) {
        throw new Error('AUTH_REQUIRED');
      }

      const result = await deleteCurrentAccount(password);
      if (!result.auditRecorded) {
        console.warn('DELETION_LOG_FAILED');
      }

      if (sessionRef.current?.user.id === id) {
        await signOutAndClearRecovery('local');
      }

      for (const key of [getAvatarKey(id), 'user', 'token']) {
        try {
          await SecureStore.deleteItemAsync(key);
        } catch {
          console.warn('LOCAL_ACCOUNT_CLEANUP_FAILED');
        }
      }
    } finally {
      finishAuthOperation();
    }
  };

  const logout = async () => {
    startAuthOperation();

    try {
      await signOutAndClearRecovery(
        recoveryRef.current?.passwordChanged
          ? 'global'
          : 'local'
      );

      try {
        await SecureStore.deleteItemAsync(
          'user'
        );

        await SecureStore.deleteItemAsync(
          'token'
        );
      } catch (error) {
        console.error(
          'Ошибка удаления старой сессии:',
          error
        );
      }
    } finally {
      finishAuthOperation();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading:
          isLoading || !isInitialized,
        isRecoveringPassword,
        isRecoveryReady,
        login,
        register,
        verifyEmail,
        resetPassword,
        verifyRecoveryCode,
        resendConfirmation,
        beginPasswordRecovery,
        completePasswordRecovery,
        cancelPasswordRecovery,
        logout,
        deleteAccount,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () =>
  useContext(AuthContext);
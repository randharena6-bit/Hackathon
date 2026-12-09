import * as LocalAuthentication from 'expo-local-authentication';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { authApi, type RegisterPayload } from './api';
import { storage } from './storage';

const SESSION_KEY = 'mahery.session';
const REMEMBERED_KEY = 'mahery.remembered';

type Remembered = { phone: string; pin: string };
type Status = 'loading' | 'signedOut' | 'signedIn';

type AuthValue = {
  status: Status;
  token: string | null;
  /** Numéro mémorisé (9 chiffres, sans +261), pour pré-remplir la connexion. */
  rememberedPhone: string | null;
  canUseBiometrics: boolean;
  signIn: (phoneDigits: string, pin: string, remember: boolean) => Promise<void>;
  signInWithBiometrics: (prompt: string) => Promise<boolean>;
  signUp: (payload: Omit<RegisterPayload, 'telephone'> & { phoneDigits: string }) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export const toInternational = (digits: string) => `+261${digits}`;

function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' && payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

async function readRemembered(): Promise<Remembered | null> {
  const raw = await storage.get(REMEMBERED_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Remembered;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [token, setToken] = useState<string | null>(null);
  const [remembered, setRemembered] = useState<Remembered | null>(null);
  const [biometricHardware, setBiometricHardware] = useState(false);

  useEffect(() => {
    (async () => {
      const [saved, rem, hasHardware, enrolled] = await Promise.all([
        storage.get(SESSION_KEY),
        readRemembered(),
        Platform.OS === 'web' ? false : LocalAuthentication.hasHardwareAsync(),
        Platform.OS === 'web' ? false : LocalAuthentication.isEnrolledAsync(),
      ]);
      setRemembered(rem);
      setBiometricHardware(hasHardware && enrolled);
      if (saved && !isExpired(saved)) {
        setToken(saved);
        setStatus('signedIn');
      } else {
        if (saved) await storage.remove(SESSION_KEY);
        setStatus('signedOut');
      }
    })();
  }, []);

  const startSession = useCallback(async (accessToken: string, persist: boolean) => {
    if (persist) await storage.set(SESSION_KEY, accessToken);
    setToken(accessToken);
    setStatus('signedIn');
  }, []);

  const signIn = useCallback<AuthValue['signIn']>(
    async (phoneDigits, pin, remember) => {
      const { accessToken } = await authApi.login(toInternational(phoneDigits), pin);
      if (remember) {
        const rem = { phone: phoneDigits, pin };
        await storage.set(REMEMBERED_KEY, JSON.stringify(rem));
        setRemembered(rem);
      } else {
        await storage.remove(REMEMBERED_KEY);
        setRemembered(null);
      }
      await startSession(accessToken, remember);
    },
    [startSession],
  );

  const signInWithBiometrics = useCallback<AuthValue['signInWithBiometrics']>(
    async (prompt) => {
      if (!remembered || !biometricHardware) return false;
      const result = await LocalAuthentication.authenticateAsync({ promptMessage: prompt });
      if (!result.success) return true; // annulé par l'utilisateur : pas une erreur
      const { accessToken } = await authApi.login(toInternational(remembered.phone), remembered.pin);
      await startSession(accessToken, true);
      return true;
    },
    [remembered, biometricHardware, startSession],
  );

  const signUp = useCallback<AuthValue['signUp']>(
    async ({ phoneDigits, ...rest }) => {
      const { accessToken } = await authApi.register({ ...rest, telephone: toInternational(phoneDigits) });
      await startSession(accessToken, true);
    },
    [startSession],
  );

  const signOut = useCallback(async () => {
    await storage.remove(SESSION_KEY);
    setToken(null);
    setStatus('signedOut');
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      status,
      token,
      rememberedPhone: remembered?.phone ?? null,
      canUseBiometrics: biometricHardware && !!remembered,
      signIn,
      signInWithBiometrics,
      signUp,
      signOut,
    }),
    [status, token, remembered, biometricHardware, signIn, signInWithBiometrics, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans <AuthProvider>');
  return ctx;
}

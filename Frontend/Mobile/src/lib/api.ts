import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * URL de l'API NestJS (préfixe /api).
 * - EXPO_PUBLIC_API_URL si défini (ex. http://192.168.1.10:3000/api)
 * - sinon l'IP de la machine qui sert Metro, port 3000 (pratique sur téléphone / émulateur)
 */
function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, '');
  if (Platform.OS === 'web') return 'http://localhost:3000/api';
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  if (host) return `http://${host}:3000/api`;
  return Platform.OS === 'android' ? 'http://10.0.2.2:3000/api' : 'http://localhost:3000/api';
}

export const API_URL = resolveApiUrl();

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function apiPost<T>(path: string, body: unknown, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError('network', 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const raw = data?.message;
    const message = Array.isArray(raw) ? raw[0] : typeof raw === 'string' ? raw : 'unknown';
    throw new ApiError(message, response.status);
  }
  return data as T;
}

export type AuthResponse = { accessToken: string; tokenType: 'Bearer' };

export type RegisterPayload = {
  nom: string;
  telephone: string;
  password: string;
  localite: string;
};

export const authApi = {
  login: (telephone: string, password: string) =>
    apiPost<AuthResponse>('/auth/login', { telephone, password }),
  register: (payload: RegisterPayload) => apiPost<AuthResponse>('/auth/register', payload),
};

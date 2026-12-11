/**
 * API simulée pour tester Connexion / Inscription sans backend ni base de données.
 * Les comptes créés sont gardés sur l'appareil (stockage local) entre deux lancements.
 *
 * Compte de démo : +261 34 12 345 67 · code 2580
 */
import { ApiError, type AuthResponse, type RegisterPayload } from './api';
import { storage } from './storage';

type MockAccount = { id: number; nom: string; telephone: string; password: string; localite: string };

const ACCOUNTS_KEY = 'mahery.mock.accounts';
const LATENCY_MS = 600;
const TOKEN_TTL_S = 8 * 60 * 60;

const DEMO_ACCOUNT: MockAccount = {
  id: 1,
  nom: 'Rabe Andrianina',
  telephone: '+261341234567',
  password: '2580',
  localite: 'Ambatondrazaka',
};

/** Compte fictif correspondant à l'identifiant du jeton (sub), pour afficher nom et commune. */
export async function getMockAccount(id: string): Promise<Omit<MockAccount, 'password'> | null> {
  const account = (await loadAccounts()).find((a) => String(a.id) === id);
  if (!account) return null;
  const { password: _password, ...rest } = account;
  return rest;
}

const wait = () => new Promise((resolve) => setTimeout(resolve, LATENCY_MS));

async function loadAccounts(): Promise<MockAccount[]> {
  const raw = await storage.get(ACCOUNTS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as MockAccount[];
    } catch {
      // stockage corrompu : on repart du compte de démo
    }
  }
  return [DEMO_ACCOUNT];
}

const base64Url = (value: string) =>
  btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** Faux JWT (ASCII uniquement pour btoa), même forme que celui du backend (sub, personId, householdId, role, exp). */
function fakeToken(account: MockAccount): AuthResponse {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = base64Url(
    JSON.stringify({
      sub: String(account.id),
      personId: String(account.id),
      householdId: String(account.id),
      role: 'ADHERENT',
      iat: now,
      exp: now + TOKEN_TTL_S,
    }),
  );
  return { accessToken: `${header}.${payload}.mock`, tokenType: 'Bearer' };
}

export const mockAuthApi = {
  async login(telephone: string, password: string): Promise<AuthResponse> {
    await wait();
    const account = (await loadAccounts()).find((a) => a.telephone === telephone);
    if (!account || account.password !== password) {
      throw new ApiError('Téléphone ou mot de passe incorrect.', 401);
    }
    return fakeToken(account);
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    await wait();
    if (!/^[0-9]{4}$/.test(payload.password)) {
      throw new ApiError('Le code secret doit contenir 4 chiffres.', 400);
    }
    const accounts = await loadAccounts();
    if (accounts.some((a) => a.telephone === payload.telephone)) {
      throw new ApiError('Ce téléphone est déjà associé à un compte.', 409);
    }
    const account: MockAccount = { id: Math.max(...accounts.map((a) => a.id)) + 1, ...payload };
    await storage.set(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
    return fakeToken(account);
  },
};

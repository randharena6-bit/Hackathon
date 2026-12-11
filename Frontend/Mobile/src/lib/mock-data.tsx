/**
 * Données fictives de l'appli (prototype marketing) : profil, paiements, demandes santé,
 * épargne, pluie de la saison et notifications.
 *
 * Tout vit en mémoire : la démo repart de zéro à chaque connexion (ou via « Réinitialiser la démo »).
 * Les actions simulent le vrai parcours : un paiement passe à « payé », une demande santé
 * est vérifiée puis remboursée au bout de quelques secondes, la sécheresse déclenche Hery Vary…
 * Montants et garanties illustratifs · offre non contractuelle.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { useAuth } from './auth';
import { addDays, nextWeekday } from './format';
import type { TranslationKey } from './i18n';
import { getMockAccount } from './mock-api';
import { normalizePhone } from './validation';

// ─── Types ────────────────────────────────────────────────────────────────────

export type Profile = {
  name: string;
  firstName: string;
  phoneDigits: string;
  localite: string;
  cooperative: string;
  /** Surface de la rizière en hectares. */
  area: number;
};

export type Wallet = 'mvola' | 'orange' | 'airtel';
export type Pocket = 'urgence' | 'intrants' | 'projet';
export type Need = 'consultation' | 'medicaments' | 'hospitalisation' | 'maternite';
export type ClaimStatus = 'sent' | 'verified' | 'paid';
export type Light = 'green' | 'orange' | 'red';

export type PaymentKind = 'salama' | 'vary' | 'varyPayout' | 'salamaRefund';

export type Payment = {
  id: string;
  ref: string;
  kind: PaymentKind;
  /** Positif : argent reçu. Négatif : cotisation payée ou à payer. */
  amount: number;
  status: 'due' | 'done';
  /** Échéance (à payer) ou date du paiement (effectué). */
  date: Date;
  wallet?: Wallet;
  claimId?: string;
};

export type Claim = {
  id: string;
  ref: string;
  need: Need;
  place: string;
  hasPhoto: boolean;
  amount: number;
  status: ClaimStatus;
  createdAt: Date;
  verifiedAt?: Date;
  paidAt?: Date;
};

export type SavingsEntry = { id: string; pocket: Pocket; amount: number; date: Date };

export type NotificationKind = 'payment' | 'claim' | 'vary' | 'savings' | 'info';

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: TranslationKey;
  body: TranslationKey;
  amount?: number;
  need?: Need;
  pocket?: Pocket;
  date: Date;
  read: boolean;
  /** Écran à ouvrir au toucher. */
  href?: string;
};

export type Weather = {
  light: Light;
  /** Pluie du mois en cours (mm). */
  rainMonth: number;
  /** Pluie cumulée depuis le repiquage (mm). */
  rainSeason: number;
  payoutDone: boolean;
};

type MockState = {
  payments: Payment[];
  claims: Claim[];
  pockets: Record<Pocket, number>;
  savings: SavingsEntry[];
  weather: Weather;
  notifications: AppNotification[];
};

// ─── Constantes de l'offre (illustratives) ────────────────────────────────────

export const OFFER = {
  varyPremiumPerHa: 41_000,
  varyPayout: 380_000,
  varyThreshold: 275,
  salamaWeekly: 3_000,
  season: '2026-2027',
  /** Étape en cours : 0 semis, 1 repiquage, 2 croissance, 3 récolte. */
  seasonStage: 2,
} as const;

/** Remboursement estimé selon le besoin (forfaits d'exemple). */
export const NEED_AMOUNTS: Record<Need, number> = {
  consultation: 12_000,
  medicaments: 8_500,
  hospitalisation: 60_000,
  maternite: 120_000,
};

export const CARE_PLACES = [
  'Ambatondrazaka · Centre de santé',
  'Ambatondrazaka · Hôpital CHRD',
  'Imerimandroso · CSB II',
  'Amparafaravola · CSB II',
];

export const WEATHER_PRESETS: Record<Light, Omit<Weather, 'payoutDone'>> = {
  green: { light: 'green', rainMonth: 170, rainSeason: 410 },
  orange: { light: 'orange', rainMonth: 96, rainSeason: 298 },
  red: { light: 'red', rainMonth: 41, rainSeason: 243 },
};

/** Pluie mensuelle (mm) : relevé satellite + normale de la zone. */
export const RAIN_CALENDAR: { month: number; normal: number; measured: number | 'current' | null }[] = [
  { month: 10, normal: 110, measured: 102 },
  { month: 11, normal: 230, measured: 'current' },
  { month: 0, normal: 280, measured: null },
  { month: 1, normal: 250, measured: null },
  { month: 2, normal: 170, measured: null },
  { month: 3, normal: 60, measured: null },
];

export const RELAIS = {
  name: 'Hanta Rasoanirina',
  phone: '+261340011122',
  coopPhone: '+261340022233',
};

const DEMO_PROFILE: Profile = {
  name: 'Rabe Andrianina',
  firstName: 'Rabe',
  phoneDigits: '341234567',
  localite: 'Ambatondrazaka',
  cooperative: 'Coopérative d’Ambatondrazaka',
  area: 1.9,
};

// ─── État initial ─────────────────────────────────────────────────────────────

let counter = 0;
const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

function reference(prefix: string, date: Date) {
  const yy = String(date.getFullYear()).slice(2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${prefix}-${yy}${mm}${dd}-${String(100 + Math.floor(Math.random() * 900))}`;
}

const at = (date: Date, hours: number, minutes = 0) => {
  const d = new Date(date);
  d.setHours(hours, minutes, 0, 0);
  return d;
};

function createInitialState(area: number): MockState {
  const now = new Date();
  const ago = (days: number, h = 10, m = 0) => at(addDays(now, -days), h, m);
  const varyPremium = Math.round(OFFER.varyPremiumPerHa * area);

  const claims: Claim[] = [
    {
      id: 'claim-medic',
      ref: 'HS-' + ago(2).toISOString().slice(2, 10).replace(/-/g, '') + '-214',
      need: 'medicaments',
      place: CARE_PLACES[0],
      hasPhoto: true,
      amount: NEED_AMOUNTS.medicaments,
      status: 'verified',
      createdAt: ago(2, 9, 12),
      verifiedAt: ago(1, 15, 40),
    },
    {
      id: 'claim-consult',
      ref: 'HS-' + ago(29).toISOString().slice(2, 10).replace(/-/g, '') + '-087',
      need: 'consultation',
      place: CARE_PLACES[0],
      hasPhoto: false,
      amount: NEED_AMOUNTS.consultation,
      status: 'paid',
      createdAt: ago(29, 8, 30),
      verifiedAt: ago(28, 11, 5),
      paidAt: ago(26, 14, 20),
    },
  ];

  const payments: Payment[] = [
    {
      id: 'pay-salama-due',
      ref: reference('CS', now),
      kind: 'salama',
      amount: -OFFER.salamaWeekly,
      status: 'due',
      date: nextWeekday(now, 1),
    },
    { id: 'pay-salama-1', ref: reference('CS', ago(4)), kind: 'salama', amount: -OFFER.salamaWeekly, status: 'done', date: ago(4, 18, 2), wallet: 'mvola' },
    { id: 'pay-salama-2', ref: reference('CS', ago(11)), kind: 'salama', amount: -OFFER.salamaWeekly, status: 'done', date: ago(11, 17, 45), wallet: 'mvola' },
    { id: 'pay-vary', ref: reference('HV', ago(21)), kind: 'vary', amount: -varyPremium, status: 'done', date: ago(21, 11, 30), wallet: 'mvola' },
    {
      id: 'pay-refund-consult',
      ref: reference('RB', ago(26)),
      kind: 'salamaRefund',
      amount: NEED_AMOUNTS.consultation,
      status: 'done',
      date: ago(26, 14, 20),
      wallet: 'mvola',
      claimId: 'claim-consult',
    },
  ];

  return {
    payments,
    claims,
    pockets: { urgence: 90_000, intrants: 120_000, projet: 90_000 },
    savings: [
      { id: 'sav-1', pocket: 'intrants', amount: 3_000, date: ago(1, 16, 10) },
      { id: 'sav-2', pocket: 'urgence', amount: 1_000, date: ago(3, 9, 0) },
      { id: 'sav-3', pocket: 'projet', amount: 5_000, date: ago(9, 12, 30) },
    ],
    weather: { ...WEATHER_PRESETS.green, payoutDone: false },
    notifications: [
      { id: 'n-due', kind: 'payment', title: 'notifDueTitle', body: 'notifDueBody', amount: OFFER.salamaWeekly, date: at(now, 7, 0), read: false, href: '/paiements/payer/pay-salama-due' },
      { id: 'n-verified', kind: 'claim', title: 'notifClaimVerifiedTitle', body: 'notifClaimVerifiedBody', need: 'medicaments', date: ago(1, 15, 40), read: false, href: '/aide/suivi/claim-medic' },
      { id: 'n-savings', kind: 'savings', title: 'notifSavingsTitle', body: 'notifSavingsBody', amount: 3_000, pocket: 'intrants', date: ago(1, 16, 10), read: true, href: '/paiements/epargne' },
      { id: 'n-rain', kind: 'vary', title: 'notifRainGreenTitle', body: 'notifRainGreenBody', amount: 170, date: ago(2, 6, 30), read: true, href: '/protections/vary' },
      { id: 'n-refund', kind: 'claim', title: 'notifClaimPaidTitle', body: 'notifClaimPaidBody', amount: NEED_AMOUNTS.consultation, need: 'consultation', date: ago(26, 14, 20), read: true, href: '/aide/suivi/claim-consult' },
    ],
  };
}

// ─── Contexte ─────────────────────────────────────────────────────────────────

type MockDataValue = MockState & {
  profile: Profile;
  pendingPayments: Payment[];
  unreadCount: number;
  savingsTotal: number;
  payPayment: (id: string, wallet: Wallet) => Promise<Payment | undefined>;
  submitClaim: (input: { need: Need; place: string; hasPhoto: boolean }) => Claim;
  deposit: (pocket: Pocket, amount: number) => void;
  withdraw: (pocket: Pocket, amount: number) => boolean;
  advanceWeather: () => void;
  resetWeather: () => void;
  markAllRead: () => void;
  resetDemo: () => void;
};

const MockDataContext = createContext<MockDataValue | null>(null);

/** Délais de la simulation de traitement d'une demande santé. */
const CLAIM_VERIFY_MS = 6_000;
const CLAIM_PAY_MS = 14_000;
const PAYMENT_LATENCY_MS = 2_200;

const notify = (n: Omit<AppNotification, 'id' | 'date' | 'read'>): AppNotification => ({
  ...n,
  id: uid('n'),
  date: new Date(),
  read: false,
});

function decodeSub(token: string | null): string | null {
  if (!token) return null;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return (JSON.parse(atob(payload)) as { sub?: string }).sub ?? null;
  } catch {
    return null;
  }
}

export function MockDataProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [profile, setProfile] = useState<Profile>(DEMO_PROFILE);
  const [state, setState] = useState<MockState>(() => createInitialState(DEMO_PROFILE.area));
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Dernier état connu, lu par les actions différées (paiement simulé).
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const sub = decodeSub(token);
    if (!sub) return;
    getMockAccount(sub).then((account) => {
      if (!account) return;
      const name = account.nom.trim();
      setProfile({
        ...DEMO_PROFILE,
        name,
        firstName: name.split(/\s+/)[0],
        phoneDigits: normalizePhone(account.telephone),
        localite: account.localite,
        cooperative: `Coopérative ${account.localite}`,
      });
    });
  }, [token]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms));
  }, []);

  const payPayment = useCallback<MockDataValue['payPayment']>(
    (id, wallet) =>
      new Promise((resolve) => {
        later(PAYMENT_LATENCY_MS, () => {
          const due = stateRef.current.payments.find((p) => p.id === id && p.status === 'due');
          if (!due) return resolve(undefined);
          const now = new Date();
          const paid: Payment = { ...due, status: 'done', wallet, date: now, ref: reference(due.kind === 'vary' ? 'HV' : 'CS', now) };
          // La cotisation santé suivante apparaît aussitôt (une par semaine), comme dans la vraie vie.
          const next: Payment[] =
            due.kind === 'salama'
              ? [{ id: uid('pay'), ref: '', kind: 'salama', amount: -OFFER.salamaWeekly, status: 'due', date: addDays(due.date, 7) }]
              : [];
          setState((s) => ({
            ...s,
            payments: [...next, ...s.payments.map((p) => (p.id === id ? paid : p))],
            notifications: [
              notify({ kind: 'payment', title: 'notifPaidTitle', body: 'notifPaidBody', amount: Math.abs(paid.amount), href: `/recu/${paid.id}` }),
              ...s.notifications.filter((n) => n.id !== 'n-due'),
            ],
          }));
          resolve(paid);
        });
      }),
    [later],
  );

  const submitClaim = useCallback<MockDataValue['submitClaim']>(
    ({ need, place, hasPhoto }) => {
      const now = new Date();
      const claim: Claim = {
        id: uid('claim'),
        ref: reference('HS', now),
        need,
        place,
        hasPhoto,
        amount: NEED_AMOUNTS[need],
        status: 'sent',
        createdAt: now,
      };
      setState((s) => ({
        ...s,
        claims: [claim, ...s.claims],
        notifications: [
          notify({ kind: 'claim', title: 'notifClaimSentTitle', body: 'notifClaimSentBody', need, href: `/aide/suivi/${claim.id}` }),
          ...s.notifications,
        ],
      }));

      later(CLAIM_VERIFY_MS, () =>
        setState((s) => ({
          ...s,
          claims: s.claims.map((c) => (c.id === claim.id ? { ...c, status: 'verified', verifiedAt: new Date() } : c)),
          notifications: [
            notify({ kind: 'claim', title: 'notifClaimVerifiedTitle', body: 'notifClaimVerifiedBody', need, href: `/aide/suivi/${claim.id}` }),
            ...s.notifications,
          ],
        })),
      );

      later(CLAIM_PAY_MS, () =>
        setState((s) => {
          const paidAt = new Date();
          const refund: Payment = {
            id: uid('pay'),
            ref: reference('RB', paidAt),
            kind: 'salamaRefund',
            amount: claim.amount,
            status: 'done',
            date: paidAt,
            wallet: 'mvola',
            claimId: claim.id,
          };
          return {
            ...s,
            claims: s.claims.map((c) => (c.id === claim.id ? { ...c, status: 'paid', paidAt } : c)),
            payments: [refund, ...s.payments],
            notifications: [
              notify({ kind: 'claim', title: 'notifClaimPaidTitle', body: 'notifClaimPaidBody', amount: claim.amount, need, href: `/aide/suivi/${claim.id}` }),
              ...s.notifications,
            ],
          };
        }),
      );
      return claim;
    },
    [later],
  );

  const deposit = useCallback<MockDataValue['deposit']>((pocket, amount) => {
    setState((s) => ({
      ...s,
      pockets: { ...s.pockets, [pocket]: s.pockets[pocket] + amount },
      savings: [{ id: uid('sav'), pocket, amount, date: new Date() }, ...s.savings],
      notifications: [
        notify({ kind: 'savings', title: 'notifSavingsTitle', body: 'notifSavingsBody', amount, pocket, href: '/paiements/epargne' }),
        ...s.notifications,
      ],
    }));
  }, []);

  const withdraw = useCallback<MockDataValue['withdraw']>(
    (pocket, amount) => {
      if (state.pockets[pocket] < amount) return false;
      setState((s) => ({
        ...s,
        pockets: { ...s.pockets, [pocket]: s.pockets[pocket] - amount },
        savings: [{ id: uid('sav'), pocket, amount: -amount, date: new Date() }, ...s.savings],
      }));
      return true;
    },
    [state.pockets],
  );

  const advanceWeather = useCallback(() => {
    setState((s) => {
      if (s.weather.light === 'green') {
        return {
          ...s,
          weather: { ...WEATHER_PRESETS.orange, payoutDone: false },
          notifications: [
            notify({ kind: 'vary', title: 'notifRainOrangeTitle', body: 'notifRainOrangeBody', amount: WEATHER_PRESETS.orange.rainMonth, href: '/protections/vary' }),
            ...s.notifications,
          ],
        };
      }
      if (s.weather.light === 'orange') {
        const now = new Date();
        const payout: Payment = {
          id: uid('pay'),
          ref: reference('HV', now),
          kind: 'varyPayout',
          amount: OFFER.varyPayout,
          status: 'done',
          date: now,
          wallet: 'mvola',
        };
        return {
          ...s,
          weather: { ...WEATHER_PRESETS.red, payoutDone: true },
          payments: [payout, ...s.payments],
          notifications: [
            notify({ kind: 'vary', title: 'notifPayoutTitle', body: 'notifPayoutBody', amount: OFFER.varyPayout, href: `/recu/${payout.id}` }),
            ...s.notifications,
          ],
        };
      }
      return s;
    });
  }, []);

  const resetWeather = useCallback(() => {
    setState((s) => ({ ...s, weather: { ...WEATHER_PRESETS.green, payoutDone: s.weather.payoutDone } }));
  }, []);

  const markAllRead = useCallback(() => {
    setState((s) =>
      s.notifications.some((n) => !n.read)
        ? { ...s, notifications: s.notifications.map((n) => (n.read ? n : { ...n, read: true })) }
        : s,
    );
  }, []);

  const resetDemo = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setState(createInitialState(profile.area));
  }, [profile.area]);

  const value = useMemo<MockDataValue>(() => {
    const pendingPayments = state.payments
      .filter((p) => p.status === 'due')
      .sort((a, b) => a.date.getTime() - b.date.getTime());
    return {
      ...state,
      profile,
      pendingPayments,
      unreadCount: state.notifications.filter((n) => !n.read).length,
      savingsTotal: state.pockets.urgence + state.pockets.intrants + state.pockets.projet,
      payPayment,
      submitClaim,
      deposit,
      withdraw,
      advanceWeather,
      resetWeather,
      markAllRead,
      resetDemo,
    };
  }, [state, profile, payPayment, submitClaim, deposit, withdraw, advanceWeather, resetWeather, markAllRead, resetDemo]);

  return <MockDataContext.Provider value={value}>{children}</MockDataContext.Provider>;
}

export function useMockData() {
  const ctx = useContext(MockDataContext);
  if (!ctx) throw new Error('useMockData doit être utilisé dans <MockDataProvider>');
  return ctx;
}

import type { IconName } from '@/components/auth/icons';
import type { Tone } from '@/constants/brand';
import type { TranslationKey } from '@/lib/i18n';
import type { ClaimStatus, Light, Need, NotificationKind, PaymentKind, Pocket, Wallet } from '@/lib/mock-data';

export const NEEDS: { key: Need; label: TranslationKey; icon: IconName }[] = [
  { key: 'consultation', label: 'needConsultation', icon: 'stethoscope' },
  { key: 'medicaments', label: 'needMedicaments', icon: 'pill' },
  { key: 'hospitalisation', label: 'needHospitalisation', icon: 'bed' },
  { key: 'maternite', label: 'needMaternite', icon: 'baby' },
];

export const needLabel = (need: Need): TranslationKey => NEEDS.find((n) => n.key === need)!.label;
export const needIcon = (need: Need): IconName => NEEDS.find((n) => n.key === need)!.icon;

export const POCKETS: { key: Pocket; label: TranslationKey; color: string; desc: TranslationKey }[] = [
  { key: 'urgence', label: 'pocketUrgence', color: '#c8412f', desc: 'pocketUrgenceDesc' },
  { key: 'intrants', label: 'pocketIntrants', color: '#17b83e', desc: 'pocketIntrantsDesc' },
  { key: 'projet', label: 'pocketProjet', color: '#9db4ff', desc: 'pocketProjetDesc' },
];

export const pocketLabel = (pocket: Pocket): TranslationKey => POCKETS.find((p) => p.key === pocket)!.label;

export const PAYMENT_KINDS: Record<PaymentKind, { title: TranslationKey; icon: IconName; tone: Tone }> = {
  salama: { title: 'payKindSalama', icon: 'heartSimple', tone: 'red' },
  vary: { title: 'payKindVary', icon: 'cloudRain', tone: 'green' },
  varyPayout: { title: 'payKindVaryPayout', icon: 'cloudRain', tone: 'green' },
  salamaRefund: { title: 'payKindRefund', icon: 'heartSimple', tone: 'green' },
};

export const WALLETS: { key: Wallet; name: string; color: string }[] = [
  { key: 'mvola', name: 'MVola', color: '#f6c400' },
  { key: 'orange', name: 'Orange Money', color: '#ff7900' },
  { key: 'airtel', name: 'Airtel Money', color: '#e40000' },
];

export const walletName = (wallet?: Wallet) => WALLETS.find((w) => w.key === wallet)?.name ?? 'MVola';

export const CLAIM_STATUS: Record<ClaimStatus, { label: TranslationKey; tone: Tone }> = {
  sent: { label: 'claimStatusSent', tone: 'amber' },
  verified: { label: 'claimStatusVerified', tone: 'navy' },
  paid: { label: 'claimStatusPaid', tone: 'green' },
};

export const LIGHTS: Record<Light, { label: TranslationKey; desc: TranslationKey; color: string; tone: Tone }> = {
  green: { label: 'lightGreen', desc: 'lightGreenDesc', color: '#17b83e', tone: 'green' },
  orange: { label: 'lightOrange', desc: 'lightOrangeDesc', color: '#f0a531', tone: 'amber' },
  red: { label: 'lightRed', desc: 'lightRedDesc', color: '#e0483a', tone: 'red' },
};

export const NOTIFICATION_ICONS: Record<NotificationKind, { icon: IconName; tone: Tone }> = {
  payment: { icon: 'card', tone: 'amber' },
  claim: { icon: 'heartSimple', tone: 'red' },
  vary: { icon: 'cloudRain', tone: 'green' },
  savings: { icon: 'database', tone: 'navy' },
  info: { icon: 'info', tone: 'navy' },
};

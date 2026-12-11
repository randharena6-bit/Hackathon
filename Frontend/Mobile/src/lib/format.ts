import type { Lang } from './translations';

const NBSP = ' ';

/** 300000 → « 300 000 Ar » ; avec sign : « + 3 000 Ar » / « − 3 000 Ar ». */
export function formatAr(amount: number, options: { sign?: boolean; unit?: boolean } = {}): string {
  const { sign = false, unit = true } = options;
  const digits = Math.round(Math.abs(amount))
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const prefix = sign ? (amount < 0 ? `−${NBSP}` : `+${NBSP}`) : amount < 0 ? '−' : '';
  return `${prefix}${digits}${unit ? `${NBSP}Ar` : ''}`;
}

/** 1.9 → « 1,9 » (virgule décimale, comme sur les maquettes). */
export const formatDecimal = (value: number) => value.toLocaleString('fr-FR', { maximumFractionDigits: 2 }).replace('.', ',');

const MONTHS: Record<Lang, string[]> = {
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
  mg: ['Janoary', 'Febroary', 'Martsa', 'Aprily', 'Mey', 'Jona', 'Jolay', 'Aogositra', 'Septambra', 'Oktobra', 'Novambra', 'Desambra'],
};
const MONTHS_SHORT: Record<Lang, string[]> = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  mg: ['Jan.', 'Feb.', 'Mar.', 'Apr.', 'Mey', 'Jon.', 'Jol.', 'Aog.', 'Sep.', 'Okt.', 'Nov.', 'Des.'],
};
const WEEKDAYS: Record<Lang, string[]> = {
  fr: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  mg: ['Alahady', 'Alatsinainy', 'Talata', 'Alarobia', 'Alakamisy', 'Zoma', 'Asabotsy'],
};
const RELATIVE: Record<Lang, { today: string; yesterday: string; tomorrow: string }> = {
  fr: { today: 'Aujourd’hui', yesterday: 'Hier', tomorrow: 'Demain' },
  mg: { today: 'Androany', yesterday: 'Omaly', tomorrow: 'Rahampitso' },
};

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const monthName = (monthIndex: number, lang: Lang) => MONTHS[lang][monthIndex];
export const monthShort = (monthIndex: number, lang: Lang) => MONTHS_SHORT[lang][monthIndex];
export const weekdayName = (date: Date, lang: Lang) => WEEKDAYS[lang][date.getDay()];

/** « Mardi 9 décembre » */
export function formatLongDate(date: Date, lang: Lang): string {
  return capitalize(`${WEEKDAYS[lang][date.getDay()]} ${date.getDate()} ${MONTHS[lang][date.getMonth()]}`);
}

/** « 20 nov. 2026 » */
export function formatShortDate(date: Date, lang: Lang, withYear = true): string {
  const base = `${date.getDate()} ${MONTHS_SHORT[lang][date.getMonth()]}`;
  return withYear ? `${base} ${date.getFullYear()}` : base;
}

export function formatTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** « Aujourd’hui », « Hier », « Lundi », sinon « 20 nov. ». Gère aussi les dates à venir proches. */
export function formatRelativeDate(date: Date, lang: Lang, now = new Date()): string {
  const diff = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (diff === 0) return RELATIVE[lang].today;
  if (diff === 1) return RELATIVE[lang].yesterday;
  if (diff === -1) return RELATIVE[lang].tomorrow;
  if (Math.abs(diff) < 7) return capitalize(WEEKDAYS[lang][date.getDay()]);
  return formatShortDate(date, lang, date.getFullYear() !== now.getFullYear());
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Prochain jour de la semaine donné (0 = dimanche … 1 = lundi), strictement après aujourd'hui. */
export function nextWeekday(from: Date, weekday: number): Date {
  const delta = ((weekday - from.getDay() + 7) % 7) || 7;
  const d = addDays(from, delta);
  d.setHours(17, 0, 0, 0);
  return d;
}

/** 341234567 → « ••• 45 67 » */
export const maskPhone = (digits: string) => `•••${NBSP}${digits.slice(5, 7)}${NBSP}${digits.slice(7, 9)}`;

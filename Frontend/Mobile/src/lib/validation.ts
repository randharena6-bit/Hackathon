/** Garde uniquement les 9 chiffres du numéro malgache (sans +261 ni 0 initial). */
export function normalizePhone(input: string): string {
  let digits = input.replace(/\D/g, '');
  if (digits.startsWith('261')) digits = digits.slice(3);
  if (digits.startsWith('0')) digits = digits.slice(1);
  return digits.slice(0, 9);
}

/** 341234567 → "34 12 345 67" */
export function formatPhone(digits: string): string {
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(' ');
}

/** Mobiles malgaches : 032, 033, 034, 037, 038 (+ 039). */
export const isValidPhone = (digits: string) => /^3[2-9]\d{7}$/.test(digits);

export type PinStrength = 'weak' | 'medium' | 'strong';

export function pinStrength(pin: string): PinStrength {
  if (pin.length < 4) return 'weak';
  const d = pin.split('').map(Number);
  const allSame = d.every((x) => x === d[0]);
  const ascending = d.every((x, i) => i === 0 || x === d[i - 1] + 1);
  const descending = d.every((x, i) => i === 0 || x === d[i - 1] - 1);
  if (allSame || ascending || descending) return 'weak';
  const distinct = new Set(d).size;
  const pairRepeat = pin.slice(0, 2) === pin.slice(2); // 1212
  const year = /^(19|20)\d\d$/.test(pin); // date de naissance probable
  if (distinct <= 2 || pairRepeat || year) return 'medium';
  return 'strong';
}

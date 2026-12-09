import { ApiError } from './api';
import type { TranslationKey } from './i18n';

/** Traduit une erreur d'API en message affichable dans la langue choisie. */
export function authErrorKey(error: unknown): TranslationKey {
  if (!(error instanceof ApiError)) return 'errUnknown';
  if (error.status === 0) return 'errNetwork';
  if (error.status === 401) return 'errBadCredentials';
  if (error.status === 409) return 'errPhoneTaken';
  return 'errUnknown';
}

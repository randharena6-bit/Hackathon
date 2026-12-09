import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { storage } from './storage';

export type Lang = 'fr' | 'mg';

const fr = {
  brandTagline: 'PAR AFG ASSURANCES',
  loginHeroA: 'Votre récolte et votre santé, ',
  loginHeroB: 'protégées.',
  values: 'Proximité · Transparence · Solidarité',
  loginTitle: 'Se connecter',
  phoneLabel: 'Numéro de téléphone',
  pinLabel: 'Code secret',
  pinForgot: 'Code oublié ?',
  pinForgotTitle: 'Code oublié',
  pinForgotBody: 'Contactez votre coopérative : elle vous aidera à choisir un nouveau code secret.',
  rememberMe: 'Se souvenir de moi sur ce téléphone',
  loginButton: 'Se connecter',
  noAccount: 'Pas de compte ?',
  createAccount: 'Créer mon compte',
  biometricPrompt: 'Se connecter à Ma-Hery',
  biometricUnavailableTitle: 'Empreinte digitale',
  biometricUnavailable:
    'Connectez-vous une première fois avec « Se souvenir de moi » activé pour utiliser votre empreinte.',
  registerHeroA: 'Rejoignez ',
  registerHeroB: 'Ma-Hery',
  registerSubtitle: 'Votre protection démarre en deux minutes.',
  step1: '1 · Mes informations',
  step2: '2 · Ma rizière',
  fullName: 'Nom complet',
  fullNamePlaceholder: 'Ex. Rabe Andrianina',
  smsHint: 'Un SMS de confirmation vous sera envoyé.',
  cooperative: 'Ma coopérative',
  cooperativePlaceholder: 'Ex. Coopérative d’Ambatondrazaka',
  privacy: 'Vos informations restent privées.',
  continue: 'Continuer',
  hasAccount: 'Déjà un compte ?',
  signIn: 'Se connecter',
  riceLocation: 'Commune de la rizière',
  riceLocationPlaceholder: 'Ex. Ambatondrazaka',
  riceArea: 'Surface (hectares)',
  riceAreaPlaceholder: 'Ex. 1,5',
  protections: 'Mes protections',
  varyDesc: 'Récolte de riz · paiement automatique si la pluie manque',
  salamaDesc: 'Santé de l’assuré · soins remboursés',
  tahiryDesc: 'Épargne · urgence, intrants et projet',
  newPin: 'Choisissez votre code secret',
  confirmPin: 'Confirmez le code secret',
  showPin: 'Afficher',
  hidePin: 'Masquer',
  strengthWeak: 'Code faible',
  strengthMedium: 'Code moyen',
  strengthStrong: 'Code solide',
  createButton: 'Créer mon compte',
  back: 'Retour',
  logout: 'Se déconnecter',
  errNameRequired: 'Indiquez votre nom complet.',
  errPhoneInvalid: 'Numéro invalide : 9 chiffres, ex. 34 12 345 67.',
  errCoopRequired: 'Indiquez votre coopérative.',
  errLocationRequired: 'Indiquez la commune de votre rizière.',
  errAreaInvalid: 'Indiquez une surface valide.',
  errProtectionRequired: 'Choisissez au moins une protection.',
  errPinIncomplete: 'Le code secret doit avoir 4 chiffres.',
  errPinWeak: 'Ce code est trop facile à deviner. Choisissez-en un autre.',
  errPinMismatch: 'Les deux codes ne sont pas identiques.',
  errNetwork: 'Impossible de joindre le serveur. Vérifiez votre connexion.',
  errBadCredentials: 'Téléphone ou code secret incorrect.',
  errPhoneTaken: 'Ce téléphone est déjà associé à un compte.',
  errUnknown: 'Une erreur est survenue. Réessayez.',
};

export type TranslationKey = keyof typeof fr;

// Traduction malagasy : à faire valider par un locuteur natif (cf. slide 11 de la présentation).
const mg: Record<TranslationKey, string> = {
  brandTagline: 'AVY AMIN’NY AFG ASSURANCES',
  loginHeroA: 'Ny vokatrao sy ny fahasalamanao, ',
  loginHeroB: 'voaaro.',
  values: 'Akaiky · Mangarahara · Firaisankina',
  loginTitle: 'Hiditra',
  phoneLabel: 'Laharana finday',
  pinLabel: 'Kaody miafina',
  pinForgot: 'Adino ny kaody?',
  pinForgotTitle: 'Adino ny kaody',
  pinForgotBody: 'Antsoy ny kaoperativanao : hanampy anao hisafidy kaody vaovao izy.',
  rememberMe: 'Tadidio aho amin’ity finday ity',
  loginButton: 'Hiditra',
  noAccount: 'Tsy manana kaonty?',
  createAccount: 'Hamorona kaonty',
  biometricPrompt: 'Hiditra ao amin’ny Ma-Hery',
  biometricUnavailableTitle: 'Dian-tanana',
  biometricUnavailable:
    'Midira indray mandeha aloha ary alefaso ny « Tadidio aho » mba hampiasana ny dian-tananao.',
  registerHeroA: 'Midira amin’ny ',
  registerHeroB: 'Ma-Hery',
  registerSubtitle: 'Manomboka ao anatin’ny roa minitra ny fiarovana anao.',
  step1: '1 · Ny momba ahy',
  step2: '2 · Ny tanimbariko',
  fullName: 'Anarana feno',
  fullNamePlaceholder: 'Ohatra : Rabe Andrianina',
  smsHint: 'Hisy SMS fanamarinana halefa aminao.',
  cooperative: 'Ny kaoperativako',
  cooperativePlaceholder: 'Ohatra : Kaoperativan’i Ambatondrazaka',
  privacy: 'Tsy miely ny mombamomba anao.',
  continue: 'Manohy',
  hasAccount: 'Efa manana kaonty?',
  signIn: 'Hiditra',
  riceLocation: 'Kaominina misy ny tanimbary',
  riceLocationPlaceholder: 'Ohatra : Ambatondrazaka',
  riceArea: 'Velarany (hektara)',
  riceAreaPlaceholder: 'Ohatra : 1,5',
  protections: 'Ny fiarovana tiako',
  varyDesc: 'Vokatra vary · voaloa ho azy raha tsy ampy ny orana',
  salamaDesc: 'Fahasalamana · averina ny saran’ny fitsaboana',
  tahiryDesc: 'Tahiry · vonjy maika, fitaovana ary tetikasa',
  newPin: 'Safidio ny kaody miafinao',
  confirmPin: 'Hamafiso ny kaody miafina',
  showPin: 'Asehoy',
  hidePin: 'Afeno',
  strengthWeak: 'Kaody malemy',
  strengthMedium: 'Kaody antonony',
  strengthStrong: 'Kaody matanjaka',
  createButton: 'Hamorona kaonty',
  back: 'Hiverina',
  logout: 'Hivoaka',
  errNameRequired: 'Ampidiro ny anaranao feno.',
  errPhoneInvalid: 'Diso ny laharana : isa 9, ohatra 34 12 345 67.',
  errCoopRequired: 'Ampidiro ny kaoperativanao.',
  errLocationRequired: 'Ampidiro ny kaominina misy ny tanimbarinao.',
  errAreaInvalid: 'Ampidiro velarana marina.',
  errProtectionRequired: 'Misafidiana fiarovana iray farafahakeliny.',
  errPinIncomplete: 'Tokony ho isa 4 ny kaody miafina.',
  errPinWeak: 'Mora vinavinaina loatra io kaody io. Misafidiana hafa.',
  errPinMismatch: 'Tsy mitovy ireo kaody roa.',
  errNetwork: 'Tsy tafiditra amin’ny mpizara. Hamarino ny fifandraisanao.',
  errBadCredentials: 'Diso ny laharana na ny kaody miafina.',
  errPhoneTaken: 'Efa misy kaonty mampiasa io laharana io.',
  errUnknown: 'Nisy olana. Andramo indray.',
};

const dictionaries: Record<Lang, Record<TranslationKey, string>> = { fr, mg };
const LANG_KEY = 'mahery.lang';

type I18nValue = { lang: Lang; setLang: (lang: Lang) => void; t: (key: TranslationKey) => string };

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');

  useEffect(() => {
    storage.get(LANG_KEY).then((saved) => {
      if (saved === 'fr' || saved === 'mg') setLangState(saved);
    });
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    storage.set(LANG_KEY, next);
  }, []);

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t: (key) => dictionaries[lang][key] }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n doit être utilisé dans <I18nProvider>');
  return ctx;
}

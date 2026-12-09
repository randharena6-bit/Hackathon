import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/auth/auth-screen';
import {
  FieldLabel,
  FormMessage,
  LinkLine,
  PhoneField,
  PinInput,
  PrimaryButton,
  TextField,
} from '@/components/auth/form';
import { Icon, type IconName } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';
import { useAuth } from '@/lib/auth';
import { authErrorKey } from '@/lib/auth-errors';
import { useI18n, type TranslationKey } from '@/lib/i18n';
import { isValidPhone, pinStrength, type PinStrength } from '@/lib/validation';

type Protection = 'vary' | 'salama' | 'tahiry';

const PROTECTIONS: { id: Protection; name: string; icon: IconName; desc: TranslationKey }[] = [
  { id: 'vary', name: 'Hery Vary', icon: 'sprout', desc: 'varyDesc' },
  { id: 'salama', name: 'Hery Salama', icon: 'heart', desc: 'salamaDesc' },
  { id: 'tahiry', name: 'Hery Tahiry', icon: 'wallet', desc: 'tahiryDesc' },
];

export default function RegisterScreen() {
  const { t } = useI18n();
  const { signUp } = useAuth();

  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<TranslationKey | null>(null);
  const [loading, setLoading] = useState(false);

  // Étape 1 · Mes informations
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [coop, setCoop] = useState('');

  // Étape 2 · Ma rizière
  const [commune, setCommune] = useState('');
  const [area, setArea] = useState('');
  const [protections, setProtections] = useState<Set<Protection>>(new Set(['vary', 'salama']));
  const [pin, setPin] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [showPin, setShowPin] = useState(false);

  const phoneValid = isValidPhone(phone);
  const areaValue = Number(area.replace(',', '.'));
  const strength = pinStrength(pin);

  function goBack() {
    setError(null);
    if (step === 2) setStep(1);
    else if (router.canGoBack()) router.back();
    else router.replace('/login');
  }

  function nextStep() {
    if (name.trim().length < 2) return setError('errNameRequired');
    if (!phoneValid) return setError('errPhoneInvalid');
    if (coop.trim().length < 2) return setError('errCoopRequired');
    setError(null);
    setStep(2);
  }

  function toggleProtection(id: Protection) {
    setProtections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setError(null);
  }

  async function submit() {
    if (commune.trim().length < 2) return setError('errLocationRequired');
    if (!(areaValue > 0 && areaValue < 1000)) return setError('errAreaInvalid');
    if (protections.size === 0) return setError('errProtectionRequired');
    if (pin.length !== 4) return setError('errPinIncomplete');
    if (strength === 'weak') return setError('errPinWeak');
    if (pin !== pinConfirm) return setError('errPinMismatch');
    setError(null);
    setLoading(true);
    try {
      // L'API actuelle enregistre nom, téléphone, code et localité.
      // Coopérative, surface et protections choisies seront envoyées quand l'API les acceptera.
      await signUp({ nom: name.trim(), phoneDigits: phone, password: pin, localite: commune.trim() });
    } catch (e) {
      setError(authErrorKey(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      heroHeight={300}
      hillScale={0.7}
      onBack={goBack}
      hero={
        <View style={styles.hero}>
          <Text style={styles.heroTitle} accessibilityRole="header">
            {t('registerHeroA')}
            <Text style={styles.heroHighlight}>{t('registerHeroB')}</Text>
          </Text>
          <Text style={styles.heroSubtitle}>{t('registerSubtitle')}</Text>
        </View>
      }>
      <Stepper step={step} />

      {step === 1 ? (
        <>
          <FieldLabel>{t('fullName')}</FieldLabel>
          <TextField
            icon="user"
            value={name}
            onChangeText={(v) => {
              setName(v);
              setError(null);
            }}
            placeholder={t('fullNamePlaceholder')}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
          />

          <FieldLabel>{t('phoneLabel')}</FieldLabel>
          <PhoneField
            variant="inline"
            digits={phone}
            onChangeDigits={(d) => {
              setPhone(d);
              setError(null);
            }}
            valid={phoneValid}
            invalid={error === 'errPhoneInvalid'}
            label={t('phoneLabel')}
          />
          {phoneValid && (
            <FormMessage tone="success" icon="check">
              {t('smsHint')}
            </FormMessage>
          )}

          <FieldLabel>{t('cooperative')}</FieldLabel>
          <TextField
            icon="users"
            value={coop}
            onChangeText={(v) => {
              setCoop(v);
              setError(null);
            }}
            placeholder={t('cooperativePlaceholder')}
            autoCapitalize="words"
            returnKeyType="done"
            onSubmitEditing={nextStep}
          />

          <View style={styles.privacy}>
            <FormMessage tone="muted" icon="lock">
              {t('privacy')}
            </FormMessage>
          </View>
        </>
      ) : (
        <>
          <FieldLabel>{t('riceLocation')}</FieldLabel>
          <TextField
            icon="mapPin"
            value={commune}
            onChangeText={(v) => {
              setCommune(v);
              setError(null);
            }}
            placeholder={t('riceLocationPlaceholder')}
            autoCapitalize="words"
          />

          <FieldLabel>{t('riceArea')}</FieldLabel>
          <TextField
            icon="ruler"
            value={area}
            onChangeText={(v) => {
              setArea(v.replace(/[^0-9.,]/g, ''));
              setError(null);
            }}
            placeholder={t('riceAreaPlaceholder')}
            keyboardType="decimal-pad"
            trailing={<Text style={styles.unit}>ha</Text>}
          />

          <FieldLabel>{t('protections')}</FieldLabel>
          <View style={styles.protections}>
            {PROTECTIONS.map((p) => {
              const selected = protections.has(p.id);
              return (
                <Pressable
                  key={p.id}
                  onPress={() => toggleProtection(p.id)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  style={[styles.protection, selected && styles.protectionSelected]}>
                  <View style={[styles.protectionIcon, selected && styles.protectionIconSelected]}>
                    <Icon name={p.icon} color={selected ? '#fff' : Brand.navy} size={22} />
                  </View>
                  <View style={styles.protectionText}>
                    <Text style={styles.protectionName}>{p.name}</Text>
                    <Text style={styles.protectionDesc}>{t(p.desc)}</Text>
                  </View>
                  <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                    {selected && <Icon name="check" color="#fff" size={16} strokeWidth={3} />}
                  </View>
                </Pressable>
              );
            })}
          </View>

          <FieldLabel
            right={
              <Pressable
                onPress={() => setShowPin((s) => !s)}
                accessibilityRole="button"
                hitSlop={8}
                style={styles.toggleVisibility}>
                <Icon name={showPin ? 'eyeOff' : 'eye'} color={Brand.navy} size={18} />
                <Text style={styles.toggleText}>{showPin ? t('hidePin') : t('showPin')}</Text>
              </Pressable>
            }>
            {t('newPin')}
          </FieldLabel>
          <PinInput
            value={pin}
            onChange={(v) => {
              setPin(v);
              setError(null);
            }}
            masked={!showPin}
            label={t('newPin')}
          />
          {pin.length > 0 && <StrengthMeter strength={strength} complete={pin.length === 4} />}

          <FieldLabel>{t('confirmPin')}</FieldLabel>
          <PinInput
            value={pinConfirm}
            onChange={(v) => {
              setPinConfirm(v);
              setError(null);
            }}
            masked={!showPin}
            label={t('confirmPin')}
            invalid={error === 'errPinMismatch'}
          />
        </>
      )}

      {error && (
        <FormMessage tone="error" icon="lock">
          {t(error)}
        </FormMessage>
      )}

      <View style={styles.actions}>
        {step === 1 ? (
          <PrimaryButton title={t('continue')} onPress={nextStep} />
        ) : (
          <PrimaryButton title={t('createButton')} onPress={submit} loading={loading} />
        )}
      </View>

      <LinkLine text={t('hasAccount')} link={t('signIn')} onPress={() => router.replace('/login')} />
    </AuthScreen>
  );
}

function Stepper({ step }: { step: 1 | 2 }) {
  const { t } = useI18n();
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: 2, now: step }}>
      <View style={styles.stepBars}>
        <View style={[styles.stepBar, styles.stepBarDone]} />
        <View style={[styles.stepBar, step === 2 && styles.stepBarDone]} />
      </View>
      <View style={styles.stepLabels}>
        <Text style={[styles.stepLabel, step === 1 && styles.stepLabelActive]}>{t('step1')}</Text>
        <Text style={[styles.stepLabel, step === 2 && styles.stepLabelActive]}>{t('step2')}</Text>
      </View>
    </View>
  );
}

const STRENGTH: Record<PinStrength, { bars: number; color: string; key: TranslationKey }> = {
  weak: { bars: 1, color: Brand.red, key: 'strengthWeak' },
  medium: { bars: 2, color: Brand.sun, key: 'strengthMedium' },
  strong: { bars: 3, color: Brand.green, key: 'strengthStrong' },
};

function StrengthMeter({ strength, complete }: { strength: PinStrength; complete: boolean }) {
  const { t } = useI18n();
  const s = STRENGTH[strength];
  return (
    <View style={styles.strength} accessibilityLiveRegion="polite">
      <View style={styles.strengthBars}>
        {[1, 2, 3].map((i) => (
          <View
            key={i}
            style={[styles.strengthBar, complete && i <= s.bars && { backgroundColor: s.color }]}
          />
        ))}
      </View>
      {complete && <Text style={[styles.strengthText, { color: s.color }]}>{t(s.key)}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: 26 },
  heroTitle: { fontFamily: BrandFonts.title, fontSize: 30, lineHeight: 38, color: '#fff' },
  heroHighlight: { color: Brand.greenSoft },
  heroSubtitle: {
    fontFamily: BrandFonts.body,
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
  },
  stepBars: { flexDirection: 'row', gap: 8 },
  stepBar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: Brand.border },
  stepBarDone: { backgroundColor: Brand.greenBright },
  stepLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  stepLabel: { fontFamily: BrandFonts.semibold, fontSize: 14, color: Brand.muted },
  stepLabelActive: { color: Brand.label },
  privacy: { marginTop: 8 },
  unit: { fontFamily: BrandFonts.semibold, fontSize: 15, color: Brand.muted },
  protections: { gap: 10 },
  protection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
  },
  protectionSelected: { borderColor: Brand.green, backgroundColor: '#f2fcf4' },
  protectionIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Brand.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  protectionIconSelected: { backgroundColor: Brand.green },
  protectionText: { flex: 1 },
  protectionName: { fontFamily: BrandFonts.titleSemi, fontSize: 16, color: Brand.navy },
  protectionDesc: { fontFamily: BrandFonts.body, fontSize: 13.5, color: Brand.muted, marginTop: 2 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: Brand.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: { backgroundColor: Brand.green, borderColor: Brand.green },
  toggleVisibility: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  toggleText: { fontFamily: BrandFonts.bold, fontSize: 14, color: Brand.navy },
  strength: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  strengthBars: { flex: 1, flexDirection: 'row', gap: 6 },
  strengthBar: { flex: 1, height: 5, borderRadius: 3, backgroundColor: Brand.border },
  strengthText: { fontFamily: BrandFonts.bold, fontSize: 13.5 },
  actions: { flexDirection: 'row', marginTop: 26 },
});

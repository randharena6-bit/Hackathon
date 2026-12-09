import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { AuthScreen } from '@/components/auth/auth-screen';
import {
  FieldLabel,
  FormMessage,
  LinkLine,
  PhoneField,
  PinInput,
  PrimaryButton,
} from '@/components/auth/form';
import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';
import { USE_MOCKS } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { authErrorKey } from '@/lib/auth-errors';
import { useI18n, type TranslationKey } from '@/lib/i18n';
import { isValidPhone } from '@/lib/validation';

export default function LoginScreen() {
  const { t } = useI18n();
  const { signIn, signInWithBiometrics, canUseBiometrics, rememberedPhone } = useAuth();

  // La session est chargée avant l'affichage de cet écran (cf. _layout) : le numéro mémorisé est déjà connu.
  const [phone, setPhone] = useState(rememberedPhone ?? '');
  const [pin, setPin] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<TranslationKey | null>(null);

  const phoneValid = isValidPhone(phone);

  async function submit() {
    if (!phoneValid) return setError('errPhoneInvalid');
    if (pin.length !== 4) return setError('errPinIncomplete');
    setError(null);
    setLoading(true);
    try {
      await signIn(phone, pin, remember);
    } catch (e) {
      const key = authErrorKey(e);
      setError(key);
      if (key === 'errBadCredentials') setPin('');
    } finally {
      setLoading(false);
    }
  }

  async function biometric() {
    if (!canUseBiometrics) {
      Alert.alert(t('biometricUnavailableTitle'), t('biometricUnavailable'));
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await signInWithBiometrics(t('biometricPrompt'));
    } catch (e) {
      setError(authErrorKey(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthScreen
      heroHeight={400}
      hillScale={0.8}
      hero={
        <View style={styles.hero}>
          <Text style={styles.heroTitle} accessibilityRole="header">
            {t('loginHeroA')}
            <Text style={styles.heroHighlight}>{t('loginHeroB')}</Text>
          </Text>
          <View style={styles.values}>
            <Icon name="shield" color={Brand.greenSoft} size={18} />
            <Text style={styles.valuesText}>{t('values')}</Text>
          </View>
        </View>
      }>
      <Text style={styles.title} accessibilityRole="header">
        {t('loginTitle')}
      </Text>
      {USE_MOCKS && (
        <Pressable
          onPress={() => {
            setPhone('341234567');
            setPin('2580');
            setError(null);
          }}
          accessibilityRole="button"
          style={styles.demo}>
          <Text style={styles.demoText}>{t('demoHint')}</Text>
        </Pressable>
      )}

      <FieldLabel>{t('phoneLabel')}</FieldLabel>
      <PhoneField
        digits={phone}
        onChangeDigits={(d) => {
          setPhone(d);
          setError(null);
        }}
        valid={phoneValid}
        invalid={error === 'errPhoneInvalid'}
        label={t('phoneLabel')}
      />

      <FieldLabel
        right={
          <Pressable
            onPress={() => Alert.alert(t('pinForgotTitle'), t('pinForgotBody'))}
            accessibilityRole="link"
            hitSlop={8}>
            <Text style={styles.forgot}>{t('pinForgot')}</Text>
          </Pressable>
        }>
        {t('pinLabel')}
      </FieldLabel>
      <PinInput
        value={pin}
        onChange={(v) => {
          setPin(v);
          setError(null);
        }}
        label={t('pinLabel')}
        invalid={error === 'errPinIncomplete' || error === 'errBadCredentials'}
      />

      <View style={styles.rememberRow}>
        <Switch
          value={remember}
          onValueChange={setRemember}
          trackColor={{ false: Brand.border, true: Brand.greenBright }}
          thumbColor="#fff"
          {...(Platform.OS === 'web' ? ({ activeThumbColor: '#fff' } as object) : null)}
          ios_backgroundColor={Brand.border}
          accessibilityLabel={t('rememberMe')}
        />
        <Text style={styles.rememberText} onPress={() => setRemember((r) => !r)}>
          {t('rememberMe')}
        </Text>
      </View>

      {error && (
        <FormMessage tone="error" icon="lock">
          {t(error)}
        </FormMessage>
      )}

      <View style={styles.actions}>
        <PrimaryButton title={t('loginButton')} onPress={submit} loading={loading} />
        <Pressable
          onPress={biometric}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel={t('biometricPrompt')}
          style={({ pressed }) => [styles.biometric, pressed && styles.biometricPressed]}>
          <Icon name="fingerprint" color={Brand.navy} size={30} strokeWidth={2} />
        </Pressable>
      </View>

      <LinkLine text={t('noAccount')} link={t('createAccount')} onPress={() => router.push('/register')} />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  hero: { marginTop: 72 },
  heroTitle: { fontFamily: BrandFonts.title, fontSize: 32, lineHeight: 40, color: '#fff' },
  heroHighlight: { color: Brand.greenSoft },
  values: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16 },
  valuesText: { fontFamily: BrandFonts.medium, fontSize: 15, color: 'rgba(255,255,255,0.88)' },
  title: { fontFamily: BrandFonts.title, fontSize: 26, color: Brand.navy, marginBottom: 2 },
  demo: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#fff5d6',
  },
  demoText: { fontFamily: BrandFonts.medium, fontSize: 13, color: '#7a5a00' },
  forgot: { fontFamily: BrandFonts.bold, fontSize: 14.5, color: Brand.navy },
  rememberRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 20 },
  rememberText: { flex: 1, fontFamily: BrandFonts.medium, fontSize: 15, color: Brand.label },
  actions: { flexDirection: 'row', gap: 12, marginTop: 26 },
  biometric: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  biometricPressed: { backgroundColor: Brand.background },
});

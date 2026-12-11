import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { NavyPanel } from '@/components/app/charts';
import { PAYMENT_KINDS, WALLETS, walletName } from '@/components/app/labels';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { AppText, Button, Card, InfoRow, Notice } from '@/components/app/ui';
import { PhoneField } from '@/components/auth/form';
import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts, BrandTones } from '@/constants/brand';
import { formatAr, formatRelativeDate, formatShortDate, formatTime } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useMockData, type Payment, type Wallet } from '@/lib/mock-data';
import { formatPhone, isValidPhone } from '@/lib/validation';

type Step = 'form' | 'confirm' | 'done';

/** Cotiser : montant clair, mobile money via Vanilla Pay, confirmation, reçu (maquette HERY 03). */
export default function PayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { payments, profile, payPayment } = useMockData();
  const [step, setStep] = useState<Step>('form');
  const [wallet, setWallet] = useState<Wallet>('mvola');
  const [phone, setPhone] = useState(profile.phoneDigits);
  const [paid, setPaid] = useState<Payment | null>(null);

  const payment = payments.find((p) => p.id === id);
  const amount = Math.abs(payment?.amount ?? 0);
  const kind = payment ? PAYMENT_KINDS[payment.kind] : null;

  async function confirm() {
    setStep('confirm');
    const result = await payPayment(id, wallet);
    setPaid(result ?? null);
    setStep('done');
  }

  if (step === 'done' && paid) {
    return (
      <AppScreen header={<BackHeader title={t('payTitle')} fallback="/paiements" />}>
        <Animated.View entering={ZoomIn.duration(350)} style={styles.successIcon}>
          <Icon name="check" color="#fff" size={44} strokeWidth={3} />
        </Animated.View>
        <Animated.View entering={FadeIn.delay(150)} style={styles.successText}>
          <AppText variant="title" style={styles.center}>
            {t('paySuccessTitle')}
          </AppText>
          <AppText variant="body" style={styles.center}>
            {t('paySuccessBody', { amount: formatAr(amount), wallet: walletName(paid.wallet) })}
          </AppText>
        </Animated.View>
        <Card style={styles.table}>
          <InfoRow first label={t('receiptRef')} value={paid.ref} />
          <InfoRow label={t('date')} value={`${formatShortDate(paid.date, lang)} · ${formatTime(paid.date)}`} />
          <InfoRow label={t('amount')} value={formatAr(amount)} />
        </Card>
        <Notice icon="message">{t('paySms')}</Notice>
        <Button title={t('seeReceipt')} variant="secondary" icon="receipt" onPress={() => router.push(`/recu/${paid.id}`)} />
        <Button title={t('backHome')} onPress={() => router.navigate('/')} />
      </AppScreen>
    );
  }

  if (!payment || (payment.status === 'done' && step === 'form')) {
    return (
      <AppScreen header={<BackHeader title={t('payTitle')} fallback="/paiements" />}>
        <Notice tone="green" icon="checkCircle" title={t('upToDateTitle')}>
          {t('alreadyPaid')}
        </Notice>
        <Button title={t('backToPayments')} variant="secondary" onPress={() => router.navigate('/paiements')} />
      </AppScreen>
    );
  }

  if (step === 'confirm') {
    return (
      <AppScreen header={<BackHeader title={t('payTitle')} fallback="/paiements" />}>
        <Card style={styles.confirmCard}>
          <ActivityIndicator size="large" color={Brand.green} />
          <AppText variant="h2" style={styles.center}>
            {t('payConfirmTitle')}
          </AppText>
          <AppText variant="body" style={styles.center}>
            {t('payConfirmBody', { wallet: walletName(wallet), phone: formatPhone(phone) })}
          </AppText>
        </Card>
        <Notice tone="amber" icon="lock">
          {t('neverSharePin')}
        </Notice>
      </AppScreen>
    );
  }

  const phoneValid = isValidPhone(phone);

  return (
    <AppScreen
      header={<BackHeader title={t('payTitle')} fallback="/paiements" />}
      footer={<Button title={t('continueToPayment')} iconRight="arrowRight" disabled={!phoneValid} onPress={confirm} style={styles.flex} />}>
      <NavyPanel>
        <Text style={styles.overline}>{kind && t(kind.title)}</Text>
        <Text style={styles.bigAmount}>{formatAr(amount)}</Text>
        <Text style={styles.panelText}>
          {t('dueBefore', { day: formatRelativeDate(payment.date, lang).toLowerCase() })} · {t('forProtection')}
        </Text>
      </NavyPanel>

      <AppText variant="h2">{t('payByMobileMoney')}</AppText>
      <View style={styles.wallets} accessibilityRole="radiogroup">
        {WALLETS.map((w) => {
          const selected = w.key === wallet;
          return (
            <Pressable
              key={w.key}
              onPress={() => setWallet(w.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={[styles.wallet, selected && styles.walletSelected]}>
              <View style={[styles.walletLogo, { backgroundColor: w.color }]}>
                <Text style={styles.walletLogoText}>{w.name.charAt(0)}</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.walletName}>{w.name}</Text>
                <Text style={styles.walletVia}>{t('viaVanillaPay')}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioOn]}>
                {selected && <Icon name="check" color="#fff" size={14} strokeWidth={3.2} />}
              </View>
            </Pressable>
          );
        })}
      </View>

      <View>
        <Text style={styles.label}>{t('phoneLabel')}</Text>
        <PhoneField digits={phone} onChangeDigits={setPhone} valid={phoneValid} invalid={phone.length === 9 && !phoneValid} label={t('phoneLabel')} />
      </View>

      <Card style={styles.totalCard}>
        <View style={styles.totalRow}>
          <AppText variant="bodyStrong">{t('totalToConfirm')}</AppText>
          <Text style={styles.totalValue}>{formatAr(amount)}</Text>
        </View>
        <AppText variant="caption">{t('feesNotice')}</AppText>
      </Card>

      <Notice tone="amber" icon="lock">
        {t('neverSharePin')}
      </Notice>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  overline: { fontFamily: BrandFonts.bold, fontSize: 12, letterSpacing: 1.2, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase' },
  bigAmount: { fontFamily: BrandFonts.title, fontSize: 40, lineHeight: 50, color: '#fff', marginTop: 6 },
  panelText: { fontFamily: BrandFonts.body, fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  wallets: { gap: 10 },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
  },
  walletSelected: { borderColor: Brand.green, borderWidth: 2, boxShadow: `0 0 0 4px ${Brand.greenRing}` },
  walletLogo: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  walletLogoText: { fontFamily: BrandFonts.title, fontSize: 18, color: '#fff' },
  walletName: { fontFamily: BrandFonts.bold, fontSize: 16, color: Brand.navy },
  walletVia: { fontFamily: BrandFonts.body, fontSize: 13, color: Brand.muted },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Brand.border, alignItems: 'center', justifyContent: 'center' },
  radioOn: { backgroundColor: Brand.green, borderColor: Brand.green },
  label: { fontFamily: BrandFonts.semibold, fontSize: 14.5, color: Brand.label, marginBottom: 8 },
  totalCard: { gap: 6, backgroundColor: '#f8faff' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalValue: { fontFamily: BrandFonts.title, fontSize: 20, color: Brand.navy },
  confirmCard: { alignItems: 'center', gap: 14, paddingVertical: 32 },
  successIcon: {
    alignSelf: 'center',
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Brand.greenBright,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    boxShadow: `0 0 0 10px ${BrandTones.green.bg}`,
  },
  successText: { gap: 6, marginBottom: 4 },
  table: { paddingVertical: 8 },
});

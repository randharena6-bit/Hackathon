import { router, useLocalSearchParams } from 'expo-router';
import { Share, StyleSheet, Text, View } from 'react-native';

import { PAYMENT_KINDS, walletName } from '@/components/app/labels';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { Button, Card, InfoRow, Notice } from '@/components/app/ui';
import { BrandLogo, Icon } from '@/components/auth/icons';
import { Brand, BrandFonts, BrandTones } from '@/constants/brand';
import { formatAr, formatShortDate, formatTime, maskPhone } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useMockData } from '@/lib/mock-data';

/** Reçu d'un paiement (cotisation versée ou argent reçu). Document de démonstration. */
export default function ReceiptScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { payments, profile } = useMockData();
  const payment = payments.find((p) => p.id === id);

  if (!payment || payment.status !== 'done') {
    return (
      <AppScreen standalone header={<BackHeader title={t('receipt')} fallback="/paiements" />}>
        <Notice>{t('receiptNotFound')}</Notice>
      </AppScreen>
    );
  }

  const kind = PAYMENT_KINDS[payment.kind];
  const incoming = payment.amount > 0;
  const date = `${formatShortDate(payment.date, lang)} · ${formatTime(payment.date)}`;

  async function share() {
    try {
      await Share.share({
        message: `Ma-Hery · ${t('receipt')} ${payment!.ref}\n${t(kind.title)} : ${formatAr(payment!.amount, { sign: true })}\n${date}\n${t('demoDocument')}`,
      });
    } catch {
      // partage annulé ou indisponible (web)
    }
  }

  return (
    <AppScreen standalone header={<BackHeader title={t('receipt')} fallback="/paiements" />}>
      <Card style={styles.receipt}>
        <View style={styles.head}>
          <BrandLogo size={44} />
          <View style={styles.flex}>
            <Text style={styles.brand}>
              <Text style={{ color: Brand.green }}>Ma-</Text>Hery
            </Text>
            <Text style={styles.tagline}>{t('brandTagline')}</Text>
          </View>
          <View style={styles.okBadge}>
            <Icon name="check" color="#fff" size={16} strokeWidth={3} />
          </View>
        </View>

        <View style={styles.amountBlock}>
          <Text style={styles.kind}>{t(kind.title)}</Text>
          <Text style={[styles.amount, incoming && { color: BrandTones.green.fg }]}>{formatAr(payment.amount, { sign: true })}</Text>
          <Text style={styles.status}>{incoming ? t('receiptReceived') : t('receiptPaid')}</Text>
        </View>

        <View style={styles.dashed} />

        <InfoRow first label={t('receiptRef')} value={payment.ref} />
        <InfoRow label={t('date')} value={date} />
        <InfoRow label={incoming ? t('beneficiary') : t('payer')} value={profile.name} />
        <InfoRow label={t('mobileMoney')} value={`${walletName(payment.wallet)} ${maskPhone(profile.phoneDigits)}`} />
        <InfoRow label={t('operator')} value="Vanilla Pay" />
        <InfoRow label={t('insurer')} value="AFG Assurances" />
      </Card>

      <Text style={styles.demo}>{t('demoDocument')}</Text>
      <View style={styles.buttons}>
        <Button title={t('share')} icon="share" variant="secondary" onPress={share} style={styles.flex} />
        <Button title={t('close')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/paiements'))} style={styles.flex} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  receipt: { paddingVertical: 20 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brand: { fontFamily: BrandFonts.title, fontSize: 20, color: Brand.navy },
  tagline: { fontFamily: BrandFonts.semibold, fontSize: 9.5, letterSpacing: 1.3, color: Brand.muted },
  okBadge: { width: 30, height: 30, borderRadius: 15, backgroundColor: Brand.greenBright, alignItems: 'center', justifyContent: 'center' },
  amountBlock: { alignItems: 'center', paddingVertical: 22, gap: 4 },
  kind: { fontFamily: BrandFonts.semibold, fontSize: 15, color: Brand.label },
  amount: { fontFamily: BrandFonts.title, fontSize: 36, lineHeight: 46, color: Brand.navy },
  status: { fontFamily: BrandFonts.medium, fontSize: 13.5, color: BrandTones.green.fg },
  dashed: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: Brand.border, marginBottom: 4 },
  demo: { fontFamily: BrandFonts.body, fontSize: 12.5, color: Brand.muted, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: 10 },
});

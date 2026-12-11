import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { NavyPanel } from '@/components/app/charts';
import { CLAIM_STATUS, needLabel } from '@/components/app/labels';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { Timeline } from '@/components/app/timeline';
import { AppText, Button, Card, InfoRow, Notice, StatusPill } from '@/components/app/ui';
import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';
import { formatAr, formatRelativeDate, formatTime, maskPhone } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useMockData } from '@/lib/mock-data';

/** Suivre mon aide : transparence jusqu'au versement (maquette HERY 05). */
export default function ClaimTrackingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useI18n();
  const { claims, payments, profile } = useMockData();
  const claim = claims.find((c) => c.id === id);

  if (!claim) {
    return (
      <AppScreen header={<BackHeader title={t('trackingTitle')} fallback="/aide" />}>
        <Notice>{t('claimNotFound')}</Notice>
      </AppScreen>
    );
  }

  const paid = claim.status === 'paid';
  const refund = payments.find((p) => p.claimId === claim.id);
  const when = (d?: Date) => (d ? `${formatRelativeDate(d, lang)} · ${formatTime(d)}` : undefined);

  return (
    <AppScreen header={<BackHeader title={t('trackingTitle')} fallback="/aide" />}>
      <NavyPanel>
        <View style={styles.panelHead}>
          <View style={[styles.panelIcon, !paid && styles.panelIconPending]}>
            <Icon name={paid ? 'check' : 'clock'} color={paid ? '#fff' : Brand.navy} size={18} strokeWidth={3} />
          </View>
          <Text style={styles.panelTitle}>{paid ? t('claimPaidTitle') : t('claimPendingTitle')}</Text>
        </View>
        <Text style={styles.panelAmount}>{formatAr(claim.amount)}</Text>
        <Text style={styles.panelText}>
          {paid ? t('claimPaidTo', { phone: maskPhone(profile.phoneDigits) }) : t('claimEstimate')}
        </Text>
      </NavyPanel>

      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <AppText variant="h2">{t('claimTitle', { need: t(needLabel(claim.need)), name: profile.firstName })}</AppText>
          <AppText variant="small">{t('claimRef', { ref: claim.ref })}</AppText>
        </View>
        <StatusPill tone={CLAIM_STATUS[claim.status].tone} label={t(CLAIM_STATUS[claim.status].label)} />
      </View>

      <Card>
        <Timeline
          steps={[
            { title: t('stepSent'), detail: when(claim.createdAt), state: 'done' },
            {
              title: t('stepVerified'),
              detail: when(claim.verifiedAt) ?? t('stepVerifiedPending'),
              state: claim.verifiedAt ? 'done' : 'current',
            },
            {
              title: t('stepPaid'),
              detail: when(claim.paidAt) ?? t('stepPaidPending'),
              state: claim.paidAt ? 'done' : claim.verifiedAt ? 'current' : 'todo',
            },
          ]}
        />
      </Card>

      <Card style={styles.table}>
        <InfoRow first label={t('carePlace')} value={claim.place} />
        <InfoRow label={t('prescriptionPhoto')} value={claim.hasPhoto ? t('yes') : t('no')} />
        <InfoRow label={t('salamaBeneficiary')} value={profile.name} />
      </Card>

      {!paid && <Notice icon="message">{t('smsNotice')}</Notice>}

      {paid && refund && (
        <Button title={t('seeReceipt')} variant="secondary" icon="receipt" onPress={() => router.push(`/recu/${refund.id}`)} />
      )}
      <Button title={t('backHome')} onPress={() => router.navigate('/')} />
      <Text style={styles.disclaimer}>{t('noRealPayment')}</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  panelHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  panelIcon: { width: 28, height: 28, borderRadius: 14, backgroundColor: Brand.greenBright, alignItems: 'center', justifyContent: 'center' },
  panelIconPending: { backgroundColor: Brand.sun },
  panelTitle: { flex: 1, fontFamily: BrandFonts.semibold, fontSize: 15, color: '#fff' },
  panelAmount: { fontFamily: BrandFonts.title, fontSize: 38, lineHeight: 48, color: '#fff', marginTop: 10 },
  panelText: { fontFamily: BrandFonts.body, fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 },
  table: { paddingVertical: 8 },
  disclaimer: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center' },
});

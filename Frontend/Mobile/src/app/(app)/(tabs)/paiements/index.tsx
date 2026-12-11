import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { NavyPanel } from '@/components/app/charts';
import { PAYMENT_KINDS, walletName } from '@/components/app/labels';
import { AppScreen, BrandBar, PageTitle } from '@/components/app/screen';
import { AppText, Button, Card, IconTile, ListRow, SectionTitle } from '@/components/app/ui';
import { Brand, BrandFonts, BrandTones } from '@/constants/brand';
import { formatAr, formatRelativeDate, formatShortDate } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useMockData } from '@/lib/mock-data';
import { formatPhone } from '@/lib/validation';

export default function PaymentsScreen() {
  const { t, lang } = useI18n();
  const { payments, pendingPayments, savingsTotal, profile } = useMockData();

  const done = payments.filter((p) => p.status === 'done').sort((a, b) => b.date.getTime() - a.date.getTime());
  const paidTotal = done.filter((p) => p.amount < 0).reduce((s, p) => s - p.amount, 0);
  const receivedTotal = done.filter((p) => p.amount > 0).reduce((s, p) => s + p.amount, 0);

  return (
    <AppScreen header={<BrandBar />}>
      <PageTitle title={t('myPayments')} subtitle={t('paymentsSubtitle')} />

      <NavyPanel>
        <View style={styles.totals}>
          <View style={styles.total}>
            <Text style={styles.totalLabel}>{t('paidThisSeason')}</Text>
            <Text style={styles.totalValue} adjustsFontSizeToFit numberOfLines={1}>
              {formatAr(paidTotal)}
            </Text>
          </View>
          <View style={styles.separator} />
          <View style={styles.total}>
            <Text style={styles.totalLabel}>{t('receivedThisSeason')}</Text>
            <Text style={[styles.totalValue, { color: Brand.greenSoft }]} adjustsFontSizeToFit numberOfLines={1}>
              {formatAr(receivedTotal, { sign: true })}
            </Text>
          </View>
        </View>
      </NavyPanel>

      {pendingPayments.length > 0 && <SectionTitle>{t('toPay')}</SectionTitle>}
      {pendingPayments.map((p) => (
        <Card key={p.id} style={styles.dueCard}>
          <View style={styles.dueBar} />
          <IconTile icon={PAYMENT_KINDS[p.kind].icon} tone="amber" size={46} />
          <View style={styles.flex}>
            <AppText variant="h3">{t(PAYMENT_KINDS[p.kind].title)}</AppText>
            <AppText variant="small">
              {formatAr(Math.abs(p.amount))} · {t('beforeDay', { day: formatRelativeDate(p.date, lang).toLowerCase() })}
            </AppText>
          </View>
          <Button title={t('pay')} compact onPress={() => router.push(`/paiements/payer/${p.id}`)} />
        </Card>
      ))}

      <Card onPress={() => router.push('/paiements/epargne')} style={styles.savingsCard}>
        <IconTile icon="database" tone="navy" size={46} />
        <View style={styles.flex}>
          <AppText variant="h3">Hery Tahiry</AppText>
          <AppText variant="small">{t('savingsCta')}</AppText>
        </View>
        <Text style={styles.savingsValue}>{formatAr(savingsTotal)}</Text>
      </Card>

      <Card style={styles.walletCard}>
        <View style={styles.walletLogo}>
          <Text style={styles.walletLogoText}>M</Text>
        </View>
        <View style={styles.flex}>
          <AppText variant="h3">{walletName('mvola')}</AppText>
          <AppText variant="small">+261 {formatPhone(profile.phoneDigits)}</AppText>
        </View>
        <Text style={styles.via}>{t('viaVanillaPay')}</Text>
      </Card>

      <SectionTitle>{t('history')}</SectionTitle>
      <Card style={styles.history}>
        {done.map((p, i) => {
          const kind = PAYMENT_KINDS[p.kind];
          const incoming = p.amount > 0;
          return (
            <ListRow
              key={p.id}
              divider={i > 0}
              icon={kind.icon}
              tone={incoming ? 'green' : kind.tone}
              title={t(kind.title)}
              subtitle={`${formatShortDate(p.date, lang)} · ${walletName(p.wallet)}`}
              right={
                <Text style={[styles.amount, { color: incoming ? BrandTones.green.fg : Brand.navy }]}>
                  {formatAr(p.amount, { sign: true })}
                </Text>
              }
              chevron={false}
              onPress={() => router.push(`/recu/${p.id}`)}
            />
          );
        })}
      </Card>
      <Text style={styles.disclaimer}>{t('demoDisclaimer')}</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  totals: { flexDirection: 'row', alignItems: 'center' },
  total: { flex: 1, gap: 4 },
  totalLabel: { fontFamily: BrandFonts.medium, fontSize: 13.5, color: 'rgba(255,255,255,0.75)' },
  totalValue: { fontFamily: BrandFonts.title, fontSize: 22, color: '#fff' },
  separator: { width: 1, alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.18)', marginHorizontal: 16 },
  dueCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dueBar: { width: 5, alignSelf: 'stretch', borderRadius: 3, backgroundColor: Brand.sun },
  savingsCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  savingsValue: { fontFamily: BrandFonts.bold, fontSize: 15.5, color: Brand.navy },
  walletCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  walletLogo: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#f6c400', alignItems: 'center', justifyContent: 'center' },
  walletLogoText: { fontFamily: BrandFonts.title, fontSize: 20, color: Brand.navy },
  via: { fontFamily: BrandFonts.semibold, fontSize: 12, color: Brand.muted },
  history: { paddingVertical: 6 },
  amount: { fontFamily: BrandFonts.bold, fontSize: 15 },
  disclaimer: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center', marginTop: 4 },
});

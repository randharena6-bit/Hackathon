import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { LIGHTS, walletName } from '@/components/app/labels';
import { NavyPanel, RainBars, RainGauge } from '@/components/app/charts';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { Timeline } from '@/components/app/timeline';
import { AppText, Button, Card, InfoRow, Notice, Segmented, StatusPill, useToast } from '@/components/app/ui';
import { Brand, BrandFonts, BrandTones } from '@/constants/brand';
import { formatAr, formatDecimal, formatShortDate, maskPhone, monthName, monthShort } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { OFFER, RAIN_CALENDAR, useMockData, type Light } from '@/lib/mock-data';

type Tab = 'saison' | 'paiement' | 'calendrier';

export default function VaryScreen() {
  const { t, lang } = useI18n();
  const { weather, profile, payments, advanceWeather, resetWeather } = useMockData();
  const [tab, setTab] = useState<Tab>('saison');
  const [toast, showToast] = useToast();

  const light = LIGHTS[weather.light];
  const currentMonth = new Date().getMonth();
  const premium = payments.find((p) => p.kind === 'vary');
  const payout = payments.find((p) => p.kind === 'varyPayout');

  function simulate() {
    if (weather.light === 'orange') showToast(t('varyPayoutToast', { amount: formatAr(OFFER.varyPayout) }));
    advanceWeather();
  }

  return (
    <AppScreen
      header={<BackHeader title="Hery Vary" fallback="/protections" right={<StatusPill tone="green" dot label={t('statusActive')} />} />}
      overlay={toast}>
      <NavyPanel>
        <RainGauge value={weather.rainMonth} light={weather.light} label={t('rainMmMonth', { month: monthName(currentMonth, lang) })} />
      </NavyPanel>

      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        options={[
          { key: 'saison', label: t('tabSeason') },
          { key: 'paiement', label: t('tabPayment') },
          { key: 'calendrier', label: t('tabCalendar') },
        ]}
      />

      {tab === 'saison' && (
        <>
          <Card style={styles.lightCard}>
            <AppText variant="h3">{t('seasonLight')}</AppText>
            <View style={styles.lightRow}>
              <View style={styles.lights} accessibilityLabel={t(light.label)}>
                {(['green', 'orange', 'red'] as Light[]).map((l) => {
                  const on = l === weather.light;
                  return (
                    <View key={l} style={[styles.lightHalo, on && { backgroundColor: `${LIGHTS[l].color}26` }]}>
                      <View style={[styles.lightBulb, { backgroundColor: on ? LIGHTS[l].color : '#e6eaf3' }]} />
                    </View>
                  );
                })}
              </View>
              <View style={styles.flex}>
                <Text style={[styles.lightLabel, { color: BrandTones[light.tone].fg }]}>{t(light.label)}</Text>
                <AppText variant="small">{t(light.desc)}</AppText>
              </View>
            </View>
          </Card>

          <Card style={styles.tableCard}>
            <InfoRow first label={t('varyPremium')} value={`${formatAr(OFFER.varyPremiumPerHa)} / ha`} />
            <InfoRow label={t('varyMyField')} value={`${formatDecimal(profile.area)} ha`} />
            <InfoRow label={t('varyThreshold')} value={`≈ ${OFFER.varyThreshold} mm`} />
            <InfoRow label={t('varySeasonRain')} value={`${weather.rainSeason} mm`} valueTone={weather.light === 'red' ? 'red' : undefined} />
          </Card>

          <Notice icon="sun" tone="green" title={t('varySatelliteTitle')}>
            {t('varySatelliteBody')}
          </Notice>

          <Card style={styles.demoCard}>
            <Text style={styles.demoBadge}>{t('demoMode')}</Text>
            <AppText variant="small">{t('varyDemoBody')}</AppText>
            {weather.light === 'red' ? (
              <Button title={t('varyDemoReset')} variant="secondary" icon="refresh" compact onPress={resetWeather} />
            ) : (
              <Button
                title={weather.light === 'green' ? t('varyDemoNextWeek') : t('varyDemoDrought')}
                variant="navy"
                icon="cloudRain"
                compact
                onPress={simulate}
              />
            )}
          </Card>
        </>
      )}

      {tab === 'paiement' && (
        <>
          {payout && (
            <Card style={styles.payoutCard}>
              <Text style={styles.payoutLabel}>{t('varyPayoutReceived')}</Text>
              <Text style={styles.payoutAmount}>{formatAr(payout.amount, { sign: true })}</Text>
              <AppText variant="small">
                {walletName(payout.wallet)} {maskPhone(profile.phoneDigits)} · {formatShortDate(payout.date, lang)}
              </AppText>
              <Button title={t('seeReceipt')} variant="secondary" icon="receipt" compact onPress={() => router.push(`/recu/${payout.id}`)} />
            </Card>
          )}

          <Card style={styles.tableCard}>
            <AppText variant="h3" style={styles.cardTitle}>
              {t('varyMyPremium')}
            </AppText>
            <InfoRow first label={t('varyCalc', { price: formatAr(OFFER.varyPremiumPerHa), area: formatDecimal(profile.area) })} value={formatAr(OFFER.varyPremiumPerHa * profile.area)} />
            <InfoRow
              label={t('status')}
              value={premium ? t('paidOn', { date: formatShortDate(premium.date, lang) }) : t('toPay')}
              valueTone={premium ? 'green' : 'amber'}
            />
            <InfoRow label={t('paidWith')} value={`${walletName(premium?.wallet)} ${maskPhone(profile.phoneDigits)}`} />
          </Card>

          <Card>
            <AppText variant="h3" style={styles.cardTitle}>
              {t('varyHowTitle')}
            </AppText>
            <Timeline
              steps={[
                { title: t('varyHow1'), detail: t('varyHow1Detail'), state: 'done' },
                { title: t('varyHow2'), detail: t('varyHow2Detail', { threshold: OFFER.varyThreshold }), state: weather.light === 'green' ? 'todo' : 'done' },
                { title: t('varyHow3', { amount: formatAr(OFFER.varyPayout) }), detail: t('varyHow3Detail'), state: weather.payoutDone ? 'done' : 'todo' },
              ]}
            />
          </Card>
          <Text style={styles.disclaimer}>{t('amountsIllustrative')}</Text>
        </>
      )}

      {tab === 'calendrier' && (
        <>
          <Card style={styles.chartCard}>
            <AppText variant="h3">{t('rainByMonth')}</AppText>
            <RainBars
              data={RAIN_CALENDAR.map((m) => ({
                label: monthShort(m.month, lang),
                normal: m.normal,
                measured: m.measured === 'current' ? weather.rainMonth : m.measured,
                current: m.measured === 'current',
              }))}
            />
            <View style={styles.legend}>
              <View style={styles.legendItem}>
                <View style={[styles.legendSwatch, { backgroundColor: '#e3e8f3' }]} />
                <AppText variant="caption">{t('legendNormal')}</AppText>
              </View>
              <View style={styles.legendItem}>
                <View style={[styles.legendSwatch, { backgroundColor: Brand.green }]} />
                <AppText variant="caption">{t('legendMeasured')}</AppText>
              </View>
            </View>
          </Card>
          <Card>
            <AppText variant="h3" style={styles.cardTitle}>
              {t('seasonCalendar', { season: OFFER.season })}
            </AppText>
            <Timeline
              steps={[
                { title: t('stageSemis'), detail: t('calSemis'), state: 'done' },
                { title: t('stageRepiquage'), detail: t('calRepiquage'), state: 'done' },
                { title: t('stageCroissance'), detail: t('calCroissance'), state: 'current' },
                { title: t('stageRecolte'), detail: t('calRecolte'), state: 'todo' },
              ]}
            />
          </Card>
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  lightCard: { gap: 12 },
  lightRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  lights: { flexDirection: 'row', gap: 4 },
  lightHalo: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  lightBulb: { width: 46, height: 46, borderRadius: 23 },
  lightLabel: { fontFamily: BrandFonts.bold, fontSize: 18 },
  tableCard: { paddingVertical: 8 },
  cardTitle: { marginBottom: 12, marginTop: 6 },
  demoCard: { gap: 10, borderStyle: 'dashed', borderColor: Brand.border, borderWidth: 1.5, backgroundColor: '#f8faff' },
  demoBadge: {
    alignSelf: 'flex-start',
    fontFamily: BrandFonts.bold,
    fontSize: 11,
    letterSpacing: 1.2,
    color: Brand.muted,
    textTransform: 'uppercase',
  },
  payoutCard: { gap: 6, backgroundColor: '#effaf2', borderColor: '#bfe9cb' },
  payoutLabel: { fontFamily: BrandFonts.semibold, fontSize: 14, color: BrandTones.green.fg },
  payoutAmount: { fontFamily: BrandFonts.title, fontSize: 32, color: BrandTones.green.fg },
  chartCard: { gap: 14 },
  legend: { flexDirection: 'row', gap: 18 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendSwatch: { width: 12, height: 12, borderRadius: 3 },
  disclaimer: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center' },
});

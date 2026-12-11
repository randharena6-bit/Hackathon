import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { callNumber } from '@/components/app/actions';
import { CLAIM_STATUS, needLabel } from '@/components/app/labels';
import { AppScreen } from '@/components/app/screen';
import { SeasonStepper } from '@/components/app/timeline';
import { AppText, Button, Card, IconTile, ListRow, SectionTitle, StatusPill } from '@/components/app/ui';
import { LanguageSwitch } from '@/components/auth/auth-screen';
import { HeroBackground } from '@/components/auth/hero-background';
import { BrandLogo, Icon, type IconName } from '@/components/auth/icons';
import { Brand, BrandFonts, BrandTones, type Tone } from '@/constants/brand';
import { formatAr, formatDecimal, formatLongDate, formatRelativeDate } from '@/lib/format';
import { useI18n, type TranslationKey } from '@/lib/i18n';
import { OFFER, RELAIS, useMockData } from '@/lib/mock-data';

const STAGES: TranslationKey[] = ['stageSemis', 'stageRepiquage', 'stageCroissance', 'stageRecolte'];

export default function HomeScreen() {
  const { t, lang } = useI18n();
  const { profile, pendingPayments, savingsTotal, weather, claims, unreadCount, payments } = useMockData();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const heroHeight = insets.top + 190;

  const due = pendingPayments[0];
  const openClaim = claims.find((c) => c.status !== 'paid');
  const payout = weather.payoutDone ? payments.find((p) => p.kind === 'varyPayout') : undefined;

  const hero = (
    <View style={{ height: heroHeight }}>
      <HeroBackground width={width} height={heroHeight} hillScale={0.42} />
      <View style={[styles.heroContent, { paddingTop: insets.top + 14 }]}>
        <View style={styles.heroRow}>
          <View style={styles.logoShadow}>
            <BrandLogo size={42} />
          </View>
          <Text style={styles.heroBrand} numberOfLines={1}>
            <Text style={{ color: Brand.greenSoft }}>Ma-</Text>Hery
          </Text>
          <LanguageSwitch />
          <Pressable
            onPress={() => router.push('/notifications')}
            accessibilityRole="button"
            accessibilityLabel={unreadCount ? t('notificationsUnread', { count: unreadCount }) : t('notifications')}
            style={({ pressed }) => [styles.bell, pressed && styles.pressed]}>
            <Icon name="bell" color="#fff" size={22} strokeWidth={2.1} />
            {unreadCount > 0 && <View style={styles.bellDot} />}
          </Pressable>
        </View>
        <Text style={styles.hello} numberOfLines={1}>
          {t('hello', { name: profile.firstName })}
        </Text>
        <Text style={styles.date}>{formatLongDate(new Date(), lang)}</Text>
      </View>
    </View>
  );

  return (
    <AppScreen hero={hero}>
      <Card style={styles.seasonCard} onPress={() => router.navigate('/protections/vary')} accessibilityLabel={t('seasonTitle', { season: OFFER.season })}>
        <View style={styles.seasonHead}>
          <AppText variant="h2">{t('seasonTitle', { season: OFFER.season })}</AppText>
          <Text style={styles.area}>{formatDecimal(profile.area)} ha</Text>
        </View>
        <SeasonStepper labels={STAGES.map((k) => t(k))} current={OFFER.seasonStage} currentHint={t('inProgress')} />
      </Card>

      {payout && (
        <Card style={styles.payoutCard} onPress={() => router.push(`/recu/${payout.id}`)}>
          <IconTile icon="cloudRain" tone="green" size={46} />
          <View style={styles.flex}>
            <Text style={styles.payoutTitle}>{t('homePayoutTitle')}</Text>
            <Text style={styles.payoutBody}>{t('homePayoutBody', { amount: formatAr(payout.amount) })}</Text>
          </View>
          <Icon name="chevronRight" color={BrandTones.green.fg} size={20} strokeWidth={2.4} />
        </Card>
      )}

      {weather.light === 'orange' && (
        <Card style={styles.alertCard} onPress={() => router.navigate('/protections/vary')}>
          <IconTile icon="alert" tone="amber" size={46} />
          <View style={styles.flex}>
            <AppText variant="h3">{t('homeRainWatchTitle')}</AppText>
            <AppText variant="small">{t('homeRainWatchBody')}</AppText>
          </View>
        </Card>
      )}

      {due ? (
        <Card style={styles.dueCard}>
          <View style={styles.dueBar} />
          <View style={styles.flex}>
            <AppText variant="h3">{t('payKindSalama')}</AppText>
            <AppText variant="small">
              {formatAr(Math.abs(due.amount))} · {t('beforeDay', { day: formatRelativeDate(due.date, lang).toLowerCase() })}
            </AppText>
          </View>
          <Button title={t('pay')} compact onPress={() => router.push(`/paiements/payer/${due.id}`)} />
        </Card>
      ) : (
        <Card style={styles.dueCard}>
          <IconTile icon="checkCircle" tone="green" size={42} />
          <View style={styles.flex}>
            <AppText variant="h3">{t('upToDateTitle')}</AppText>
            <AppText variant="small">{t('upToDateBody')}</AppText>
          </View>
        </Card>
      )}

      {openClaim && (
        <Card style={styles.claimCard} onPress={() => router.navigate(`/aide/suivi/${openClaim.id}`)}>
          <IconTile icon="heartSimple" tone="red" size={42} />
          <View style={styles.flex}>
            <AppText variant="h3">{t('claimOngoing', { need: t(needLabel(openClaim.need)) })}</AppText>
            <AppText variant="small">{t('claimRef', { ref: openClaim.ref })}</AppText>
          </View>
          <StatusPill tone={CLAIM_STATUS[openClaim.status].tone} label={t(CLAIM_STATUS[openClaim.status].label)} />
        </Card>
      )}

      <SectionTitle>{t('myProtections')}</SectionTitle>
      <Card style={styles.listCard}>
        <ListRow
          icon="cloudRain"
          tone="green"
          title="Hery Vary"
          subtitle={t('varySubtitle')}
          right={<StatusPill tone="green" label={t('statusActive')} />}
          onPress={() => router.navigate('/protections/vary')}
        />
        <ListRow
          divider
          icon="heartSimple"
          tone="red"
          title="Hery Salama"
          subtitle={t('salamaSubtitle')}
          right={<StatusPill tone="green" label={t('statusActive')} />}
          onPress={() => router.navigate('/protections/salama')}
        />
        <ListRow
          divider
          icon="database"
          tone="navy"
          title="Hery Tahiry"
          subtitle={t('tahirySubtitle')}
          right={<Text style={styles.balance}>{formatAr(savingsTotal)}</Text>}
          onPress={() => router.navigate('/protections/tahiry')}
        />
      </Card>

      <Card style={styles.shortcuts}>
        <Shortcut icon="heartSimple" tone="red" label={t('shortcutHelp')} onPress={() => router.navigate('/aide/demande')} />
        <Shortcut icon="phoneCall" tone="navy" label={t('shortcutCall')} onPress={() => callNumber(RELAIS.coopPhone, profile.cooperative)} />
        <Shortcut icon="clock" tone="amber" label={t('shortcutPayments')} onPress={() => router.navigate('/paiements')} />
      </Card>

      <Text style={styles.disclaimer}>{t('demoDisclaimer')}</Text>
    </AppScreen>
  );
}

function Shortcut({ icon, tone, label, onPress }: { icon: IconName; tone: Tone; label: string; onPress: () => void }) {
  const c = BrandTones[tone];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.shortcut, pressed && styles.pressed]}>
      <View style={[styles.shortcutIcon, { backgroundColor: c.bg }]}>
        <Icon name={icon} color={c.fg} size={24} strokeWidth={2.1} />
      </View>
      <Text style={styles.shortcutLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  pressed: { opacity: 0.75 },
  heroContent: { paddingHorizontal: 20, width: '100%', maxWidth: 560, alignSelf: 'center' },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoShadow: { borderRadius: 12, boxShadow: '0 6px 18px rgba(34, 196, 71, 0.45)' },
  heroBrand: { flex: 1, fontFamily: BrandFonts.title, fontSize: 22, color: '#fff' },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Brand.red,
    borderWidth: 2,
    borderColor: Brand.navy,
  },
  hello: { fontFamily: BrandFonts.title, fontSize: 30, lineHeight: 38, color: '#fff', marginTop: 18 },
  date: { fontFamily: BrandFonts.body, fontSize: 15, color: 'rgba(255,255,255,0.82)' },
  seasonCard: { marginTop: -42, gap: 16 },
  seasonHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  area: { fontFamily: BrandFonts.medium, fontSize: 14.5, color: Brand.muted },
  payoutCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#effaf2', borderColor: '#bfe9cb' },
  payoutTitle: { fontFamily: BrandFonts.bold, fontSize: 16, color: BrandTones.green.fg },
  payoutBody: { fontFamily: BrandFonts.medium, fontSize: 14, color: Brand.label },
  alertCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fffaf0', borderColor: '#f3dfa8' },
  dueCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dueBar: { width: 5, alignSelf: 'stretch', borderRadius: 3, backgroundColor: Brand.sun },
  claimCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  listCard: { paddingVertical: 6 },
  balance: { fontFamily: BrandFonts.bold, fontSize: 15, color: Brand.navy },
  shortcuts: { flexDirection: 'row', paddingHorizontal: 8 },
  shortcut: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 4 },
  shortcutIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  shortcutLabel: { fontFamily: BrandFonts.semibold, fontSize: 13.5, lineHeight: 18, color: Brand.navy, textAlign: 'center' },
  disclaimer: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center', marginTop: 4 },
});

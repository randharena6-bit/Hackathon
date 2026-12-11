import { router, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { LIGHTS, POCKETS } from '@/components/app/labels';
import { AppScreen, BrandBar, PageTitle } from '@/components/app/screen';
import { Button, IconTile, InfoRow, Segmented, StatusPill } from '@/components/app/ui';
import { Icon, type IconName } from '@/components/auth/icons';
import { Brand, BrandFonts, type Tone } from '@/constants/brand';
import { formatAr, formatDecimal, formatRelativeDate } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { OFFER, useMockData } from '@/lib/mock-data';

type Filter = 'all' | 'recolte' | 'sante' | 'epargne';
type ProductId = 'vary' | 'salama' | 'tahiry';

const CATEGORY: Record<ProductId, Filter> = { vary: 'recolte', salama: 'sante', tahiry: 'epargne' };

export default function ProtectionsScreen() {
  const { t, lang } = useI18n();
  const { profile, weather, pockets, savingsTotal, pendingPayments, claims } = useMockData();
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<ProductId | null>(null);

  const nextDue = pendingPayments.find((p) => p.kind === 'salama');
  const ongoing = claims.filter((c) => c.status !== 'paid').length;
  const light = LIGHTS[weather.light];

  const products: {
    id: ProductId;
    icon: IconName;
    tone: Tone;
    subtitle: string;
    status: ReactNode;
    href: Href;
    rows: [string, string][];
  }[] = [
    {
      id: 'vary',
      icon: 'cloudRain',
      tone: 'green',
      subtitle: t('varySubtitle'),
      status: <StatusPill tone="green" dot label={t('statusActive')} />,
      href: '/protections/vary',
      rows: [
        [t('varyPremium'), `${formatAr(OFFER.varyPremiumPerHa)} / ha`],
        [t('varyMyField'), `${formatDecimal(profile.area)} ha`],
        [t('varySeasonPremium'), formatAr(OFFER.varyPremiumPerHa * profile.area)],
        [t('varyMaxPayout'), formatAr(OFFER.varyPayout)],
        [t('varyLight'), t(light.label)],
      ],
    },
    {
      id: 'salama',
      icon: 'heartSimple',
      tone: 'red',
      subtitle: t('salamaSubtitle'),
      status: <StatusPill tone="green" dot label={t('statusActive')} />,
      href: '/protections/salama',
      rows: [
        [t('salamaContribution'), `${formatAr(OFFER.salamaWeekly)} / ${t('week')}`],
        [t('salamaBeneficiary'), t('salamaInsuredOnly', { name: profile.firstName })],
        [t('salamaNextDue'), nextDue ? formatRelativeDate(nextDue.date, lang) : t('upToDateTitle')],
        [t('salamaOngoing'), String(ongoing)],
      ],
    },
    {
      id: 'tahiry',
      icon: 'database',
      tone: 'navy',
      subtitle: t('tahiryPockets'),
      status: <StatusPill tone="navy" label={t('statusOpen')} />,
      href: '/protections/tahiry',
      rows: [
        [t('tahiryBalance'), formatAr(savingsTotal)],
        ...POCKETS.map((p): [string, string] => [t(p.label), formatAr(pockets[p.key])]),
      ],
    },
  ];

  const visible = products.filter((p) => filter === 'all' || CATEGORY[p.id] === filter);

  return (
    <AppScreen header={<BrandBar />}>
      <PageTitle
        title={t('myProtections')}
        subtitle={t('protectionsSubtitle', { name: profile.firstName, area: formatDecimal(profile.area) })}
      />
      <Segmented<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { key: 'all', label: t('filterAll') },
          { key: 'recolte', label: t('filterRecolte') },
          { key: 'sante', label: t('filterSante') },
          { key: 'epargne', label: t('filterEpargne') },
        ]}
      />

      {visible.map((p) => {
        const expanded = open === p.id;
        const name = p.id === 'vary' ? 'Hery Vary' : p.id === 'salama' ? 'Hery Salama' : 'Hery Tahiry';
        return (
          <Animated.View key={p.id} layout={LinearTransition.duration(220)} style={styles.card}>
            <Pressable
              onPress={() => setOpen(expanded ? null : p.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              style={({ pressed }) => [styles.cardHead, pressed && styles.pressed]}>
              <IconTile icon={p.icon} tone={p.tone} size={54} />
              <View style={styles.flex}>
                <Text style={styles.name}>{name}</Text>
                <Text style={styles.subtitle} numberOfLines={1}>
                  {p.subtitle}
                </Text>
              </View>
              {p.status}
              <View style={expanded && styles.chevronOpen}>
                <Icon name="chevronRight" size={20} color={Brand.placeholder} strokeWidth={2.4} />
              </View>
            </Pressable>
            {expanded && (
              <Animated.View entering={FadeIn.duration(200)} style={styles.details}>
                {p.rows.map(([label, value], i) => (
                  <InfoRow key={label} label={label} value={value} first={i === 0} />
                ))}
                <Button title={t('seeDetails')} variant="secondary" iconRight="arrowRight" compact onPress={() => router.navigate(p.href)} style={styles.detailsButton} />
              </Animated.View>
            )}
          </Animated.View>
        );
      })}

      <Text style={styles.disclaimer}>{t('demoDisclaimer')}</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  pressed: { opacity: 0.8 },
  card: {
    backgroundColor: Brand.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#e3e8f3',
    boxShadow: '0 4px 14px rgba(10, 26, 99, 0.05)',
    overflow: 'hidden',
  },
  cardHead: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  name: { fontFamily: BrandFonts.bold, fontSize: 18, color: Brand.navy },
  subtitle: { fontFamily: BrandFonts.body, fontSize: 14, color: Brand.muted },
  chevronOpen: { transform: [{ rotate: '90deg' }] },
  details: { paddingHorizontal: 18, paddingBottom: 16, borderTopWidth: 1, borderTopColor: '#eef1f7' },
  detailsButton: { marginTop: 8 },
  disclaimer: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center', marginTop: 8 },
});

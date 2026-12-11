import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { CLAIM_STATUS, NEEDS, needIcon, needLabel } from '@/components/app/labels';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { AppText, Button, Card, Chip, IconTile, InfoRow, Notice, Segmented, StatusPill } from '@/components/app/ui';
import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts, BrandTones } from '@/constants/brand';
import { formatAr, formatRelativeDate } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { CARE_PLACES, NEED_AMOUNTS, OFFER, RELAIS, useMockData, type Need } from '@/lib/mock-data';

export type SalamaTab = 'demander' | 'suivi' | 'couverture';

/** Hery Salama : demander un remboursement, suivre ses demandes, voir sa couverture (slide 8). */
export function SalamaScreen({ initialTab = 'demander', fallback }: { initialTab?: SalamaTab; fallback: Href }) {
  const { t, lang } = useI18n();
  const { profile, claims, submitClaim } = useMockData();
  const [tab, setTab] = useState<SalamaTab>(initialTab);
  const [need, setNeed] = useState<Need>('consultation');
  const [place, setPlace] = useState(CARE_PLACES[0]);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [sending, setSending] = useState(false);

  function send() {
    setSending(true);
    // Petit délai pour l'effet « envoi », puis ouverture du suivi.
    setTimeout(() => {
      const claim = submitClaim({ need, place, hasPhoto });
      setSending(false);
      setHasPhoto(false);
      router.push(`/aide/suivi/${claim.id}`);
    }, 700);
  }

  const footer =
    tab === 'demander' ? (
      <Button title={t('sendRequest')} iconRight="arrowRight" loading={sending} onPress={send} style={styles.flex} />
    ) : undefined;

  return (
    <AppScreen
      header={<BackHeader title="Hery Salama" fallback={fallback} right={<StatusPill tone="green" dot label={t('statusActive')} />} />}
      footer={footer}>
      <Segmented<SalamaTab>
        value={tab}
        onChange={setTab}
        options={[
          { key: 'demander', label: t('tabRequest') },
          { key: 'suivi', label: t('tabTracking') },
          { key: 'couverture', label: t('tabCoverage') },
        ]}
      />

      {tab === 'demander' && (
        <>
          <Card style={styles.gap}>
            <AppText variant="h3">{t('salamaQ1')}</AppText>
            <View style={styles.chips} accessibilityRole="radiogroup">
              {NEEDS.map((n) => (
                <Chip key={n.key} label={t(n.label)} selected={need === n.key} onPress={() => setNeed(n.key)} />
              ))}
            </View>
          </Card>

          <Card style={styles.gap}>
            <AppText variant="h3">{t('salamaQ2')}</AppText>
            <Pressable
              onPress={() => setPlaceOpen((o) => !o)}
              accessibilityRole="button"
              accessibilityState={{ expanded: placeOpen }}
              style={[styles.select, placeOpen && styles.selectOpen]}>
              <Icon name="mapPin" color={Brand.muted} size={22} />
              <Text style={styles.selectText} numberOfLines={1}>
                {place}
              </Text>
              <Icon name="chevronDown" color={Brand.muted} size={20} strokeWidth={2.4} />
            </Pressable>
            {placeOpen && (
              <Animated.View entering={FadeIn.duration(150)} style={styles.options}>
                {CARE_PLACES.map((p) => (
                  <Pressable
                    key={p}
                    onPress={() => {
                      setPlace(p);
                      setPlaceOpen(false);
                    }}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: p === place }}
                    style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}>
                    <Text style={[styles.optionText, p === place && styles.optionTextActive]}>{p}</Text>
                    {p === place && <Icon name="check" color={Brand.green} size={20} strokeWidth={2.6} />}
                  </Pressable>
                ))}
              </Animated.View>
            )}
          </Card>

          <Card style={styles.photoCard} onPress={() => setHasPhoto((v) => !v)} accessibilityLabel={t('prescriptionPhoto')}>
            {hasPhoto ? (
              <View style={styles.photoThumb}>
                <Icon name="receipt" color={BrandTones.green.fg} size={28} />
              </View>
            ) : (
              <View style={styles.photoAdd}>
                <Icon name="plus" color={Brand.muted} size={26} />
              </View>
            )}
            <View style={styles.flex}>
              <AppText variant="h3">{t('prescriptionPhoto')}</AppText>
              <AppText variant="small">{hasPhoto ? t('prescriptionAdded') : t('optional')}</AppText>
            </View>
            {hasPhoto ? <Icon name="close" color={Brand.muted} size={20} /> : <Icon name="camera" color={Brand.muted} size={22} />}
          </Card>

          <Notice tone="green" icon="checkCircle" title={t('estimatedRefund', { amount: formatAr(NEED_AMOUNTS[need]) })}>
            {t('salamaInsuredNotice', { name: profile.name })}
          </Notice>
          <Notice tone="amber" icon="users" title={t('notAloneTitle')}>
            {t('notAloneBody', { relais: RELAIS.name })}
          </Notice>
        </>
      )}

      {tab === 'suivi' && (
        <>
          {claims.length === 0 && <AppText variant="small">{t('noClaims')}</AppText>}
          {claims.map((c) => (
            <Card key={c.id} style={styles.claimCard} onPress={() => router.navigate(`/aide/suivi/${c.id}`)}>
              <IconTile icon={needIcon(c.need)} tone="red" size={46} />
              <View style={styles.flex}>
                <AppText variant="h3">{t(needLabel(c.need))}</AppText>
                <AppText variant="small">
                  {formatRelativeDate(c.createdAt, lang)} · {formatAr(c.amount)}
                </AppText>
              </View>
              <StatusPill tone={CLAIM_STATUS[c.status].tone} label={t(CLAIM_STATUS[c.status].label)} />
            </Card>
          ))}
          <Notice icon="message">{t('smsNotice')}</Notice>
        </>
      )}

      {tab === 'couverture' && (
        <>
          <Card style={styles.table}>
            <AppText variant="h3" style={styles.tableTitle}>
              {t('coverageTitle')}
            </AppText>
            <InfoRow first label={t('needConsultation')} value={t('coverConsultation')} />
            <InfoRow label={t('needMedicaments')} value={t('coverMedicaments')} />
            <InfoRow label={t('needHospitalisation')} value={t('coverFlat', { amount: formatAr(NEED_AMOUNTS.hospitalisation) })} />
            <InfoRow label={t('needMaternite')} value={t('coverFlat', { amount: formatAr(NEED_AMOUNTS.maternite) })} />
          </Card>
          <Card style={styles.table}>
            <InfoRow first label={t('salamaBeneficiary')} value={t('salamaInsuredOnly', { name: profile.firstName })} />
            <InfoRow label={t('salamaContribution')} value={`${formatAr(OFFER.salamaWeekly)} / ${t('week')}`} />
            <InfoRow label={t('validatedBy')} value={t('localCommittee')} />
          </Card>
          <Notice tone="amber" icon="alert" title={t('knowBeforeTitle')}>
            {t('knowBeforeBody')}
          </Notice>
          <Text style={styles.disclaimer}>{t('amountsIllustrative')}</Text>
        </>
      )}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  gap: { gap: 14 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  select: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Brand.border,
  },
  selectOpen: { borderColor: Brand.green, boxShadow: `0 0 0 4px ${Brand.greenRing}` },
  selectText: { flex: 1, fontFamily: BrandFonts.semibold, fontSize: 15.5, color: Brand.navy },
  options: { borderRadius: 16, borderWidth: 1, borderColor: '#e3e8f3', overflow: 'hidden' },
  option: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, gap: 10, borderBottomWidth: 1, borderBottomColor: '#eef1f7' },
  optionPressed: { backgroundColor: '#f3f6fc' },
  optionText: { flex: 1, fontFamily: BrandFonts.medium, fontSize: 15, color: Brand.label },
  optionTextActive: { fontFamily: BrandFonts.bold, color: Brand.navy },
  photoCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photoAdd: {
    width: 56,
    height: 56,
    borderRadius: 14,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Brand.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoThumb: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: BrandTones.green.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimCard: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  table: { paddingVertical: 8 },
  tableTitle: { marginTop: 6, marginBottom: 6 },
  disclaimer: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center' },
});

import type { Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Donut, NavyPanel } from '@/components/app/charts';
import { POCKETS, pocketLabel } from '@/components/app/labels';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { AppText, Button, Card, Chip, StatusPill, useToast } from '@/components/app/ui';
import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts, BrandTones } from '@/constants/brand';
import { formatAr, formatRelativeDate } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useMockData, type Pocket } from '@/lib/mock-data';

const QUICK_AMOUNTS = [1_000, 3_000, 5_000, 10_000];

/** Hery Tahiry : épargne en trois poches, dépôt et retrait rapides (slide 9). */
export function TahiryScreen({ fallback }: { fallback: Href }) {
  const { t, lang } = useI18n();
  const { pockets, savings, savingsTotal, deposit, withdraw } = useMockData();
  const [amount, setAmount] = useState(3_000);
  const [pocket, setPocket] = useState<Pocket>('intrants');
  const [toast, showToast] = useToast();

  const pocketName = t(pocketLabel(pocket));

  function add() {
    deposit(pocket, amount);
    showToast(t('savingsAdded', { amount: formatAr(amount), pocket: pocketName }));
  }

  function remove() {
    if (withdraw(pocket, amount)) showToast(t('savingsWithdrawn', { amount: formatAr(amount), pocket: pocketName }), 'navy');
    else showToast(t('savingsInsufficient', { pocket: pocketName }), 'red');
  }

  return (
    <AppScreen
      header={<BackHeader title="Hery Tahiry" fallback={fallback} right={<StatusPill tone="navy" label={t('statusOpen')} />} />}
      overlay={toast}
      footer={
        <>
          <Button title={t('add')} icon="plus" onPress={add} style={styles.addButton} />
          <Button title={t('withdraw')} icon="minus" variant="secondary" onPress={remove} style={styles.flex} />
        </>
      }>
      <NavyPanel>
        <View style={styles.summary}>
          <View style={styles.donut}>
            <Donut segments={POCKETS.map((p) => ({ value: pockets[p.key], color: p.color }))} />
            <View style={styles.donutCenter}>
              <Text style={styles.donutTotal} adjustsFontSizeToFit numberOfLines={1}>
                {formatAr(savingsTotal, { unit: false })}
              </Text>
              <Text style={styles.donutUnit}>Ar</Text>
            </View>
          </View>
          <View style={styles.legend}>
            {POCKETS.map((p) => (
              <View key={p.key} style={styles.legendRow}>
                <View style={[styles.swatch, { backgroundColor: p.color }]} />
                <Text style={styles.legendLabel} numberOfLines={1}>
                  {t(p.label)}
                </Text>
                <Text style={styles.legendValue}>{formatAr(pockets[p.key], { unit: false })}</Text>
              </View>
            ))}
          </View>
        </View>
        <Text style={styles.panelNote}>{t('amountsIllustrative')}</Text>
      </NavyPanel>

      <Card style={styles.gap}>
        <AppText variant="h3">{t('addToSavings')}</AppText>
        <View style={styles.amounts} accessibilityRole="radiogroup">
          {QUICK_AMOUNTS.map((a) => (
            <Chip key={a} label={formatAr(a, { unit: false })} selected={amount === a} onPress={() => setAmount(a)} style={styles.amountChip} />
          ))}
        </View>
        <AppText variant="small">{t('inPocket')}</AppText>
        <View style={styles.pockets} accessibilityRole="radiogroup">
          {POCKETS.map((p) => (
            <Chip key={p.key} label={t(p.label)} selected={pocket === p.key} onPress={() => setPocket(p.key)} />
          ))}
        </View>
        <AppText variant="caption">{t(POCKETS.find((p) => p.key === pocket)!.desc)}</AppText>
      </Card>

      <Card style={styles.history}>
        {savings.slice(0, 6).map((entry, i) => {
          const positive = entry.amount > 0;
          const tone = positive ? BrandTones.green : BrandTones.navy;
          return (
            <View key={entry.id} style={[styles.historyRow, i > 0 && styles.divider]}>
              <View style={[styles.historyIcon, { backgroundColor: tone.bg }]}>
                <Icon name={positive ? 'plus' : 'minus'} color={tone.fg} size={18} strokeWidth={2.6} />
              </View>
              <View style={styles.flex}>
                <Text style={styles.historyTitle}>
                  {t(positive ? 'depositOf' : 'withdrawalOf', { pocket: t(pocketLabel(entry.pocket)) })}
                </Text>
                <AppText variant="small">{formatRelativeDate(entry.date, lang)}</AppText>
              </View>
              <Text style={[styles.historyAmount, { color: tone.fg }]}>{formatAr(entry.amount, { sign: true })}</Text>
            </View>
          );
        })}
      </Card>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  addButton: { flex: 1.6 },
  gap: { gap: 12 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  donut: { width: 132, height: 132, alignItems: 'center', justifyContent: 'center' },
  donutCenter: { position: 'absolute', alignItems: 'center', width: 82 },
  donutTotal: { fontFamily: BrandFonts.title, fontSize: 19, color: '#fff' },
  donutUnit: { fontFamily: BrandFonts.semibold, fontSize: 13, color: Brand.greenSoft, marginTop: -4 },
  legend: { flex: 1, gap: 10 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  swatch: { width: 12, height: 12, borderRadius: 3 },
  legendLabel: { flex: 1, fontFamily: BrandFonts.body, fontSize: 15, color: 'rgba(255,255,255,0.88)' },
  legendValue: { fontFamily: BrandFonts.bold, fontSize: 15, color: '#fff' },
  panelNote: { fontFamily: BrandFonts.body, fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 16 },
  amounts: { flexDirection: 'row', gap: 8 },
  amountChip: { flex: 1, justifyContent: 'center', paddingHorizontal: 4 },
  pockets: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  history: { paddingVertical: 6 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  divider: { borderTopWidth: 1, borderTopColor: '#eef1f7' },
  historyIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  historyTitle: { fontFamily: BrandFonts.bold, fontSize: 15.5, color: Brand.navy },
  historyAmount: { fontFamily: BrandFonts.bold, fontSize: 15.5 },
});

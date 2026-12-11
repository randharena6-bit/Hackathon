import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { callNumber, sendSms } from '@/components/app/actions';
import { CLAIM_STATUS, needIcon, needLabel } from '@/components/app/labels';
import { AppScreen, BrandBar, PageTitle } from '@/components/app/screen';
import { AppText, Button, Card, IconTile, InfoRow, SectionTitle, StatusPill, useToast } from '@/components/app/ui';
import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';
import { useAuth } from '@/lib/auth';
import { formatAr, formatDecimal, formatRelativeDate } from '@/lib/format';
import { useI18n, type TranslationKey } from '@/lib/i18n';
import { RELAIS, useMockData } from '@/lib/mock-data';
import { formatPhone } from '@/lib/validation';

const FAQ: [TranslationKey, TranslationKey][] = [
  ['faqQ1', 'faqA1'],
  ['faqQ2', 'faqA2'],
  ['faqQ3', 'faqA3'],
  ['faqQ4', 'faqA4'],
  ['faqQ5', 'faqA5'],
];

export default function HelpScreen() {
  const { t, lang } = useI18n();
  const { signOut } = useAuth();
  const { claims, profile, resetDemo } = useMockData();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [toast, showToast] = useToast();

  function confirmReset() {
    const run = () => {
      resetDemo();
      showToast(t('demoResetDone'));
    };
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(t('demoResetConfirm')) ?? true) run();
    } else {
      Alert.alert(t('demoReset'), t('demoResetConfirm'), [
        { text: t('cancel'), style: 'cancel' },
        { text: t('demoReset'), onPress: run },
      ]);
    }
  }

  return (
    <AppScreen header={<BrandBar />} overlay={toast}>
      <PageTitle title={t('helpTitle')} subtitle={t('helpSubtitle')} />

      <Card style={styles.cta} onPress={() => router.push('/aide/demande')}>
        <IconTile icon="heartSimple" tone="red" size={54} />
        <View style={styles.flex}>
          <AppText variant="h2">{t('shortcutHelp')}</AppText>
          <AppText variant="small">{t('helpCtaBody')}</AppText>
        </View>
        <Icon name="arrowRight" color={Brand.navy} size={22} strokeWidth={2.4} />
      </Card>

      <SectionTitle>{t('myRequests')}</SectionTitle>
      {claims.slice(0, 4).map((c) => (
        <Card key={c.id} style={styles.row} onPress={() => router.push(`/aide/suivi/${c.id}`)}>
          <IconTile icon={needIcon(c.need)} tone="red" size={44} />
          <View style={styles.flex}>
            <AppText variant="h3">{t(needLabel(c.need))}</AppText>
            <AppText variant="small">
              {formatRelativeDate(c.createdAt, lang)} · {formatAr(c.amount)}
            </AppText>
          </View>
          <StatusPill tone={CLAIM_STATUS[c.status].tone} label={t(CLAIM_STATUS[c.status].label)} />
        </Card>
      ))}

      <SectionTitle>{t('relaisTitle')}</SectionTitle>
      <Card style={styles.relais}>
        <View style={styles.relaisHead}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {RELAIS.name
                .split(' ')
                .map((w) => w[0])
                .join('')}
            </Text>
          </View>
          <View style={styles.flex}>
            <AppText variant="h3">{RELAIS.name}</AppText>
            <AppText variant="small">{t('relaisRole', { coop: profile.cooperative })}</AppText>
          </View>
        </View>
        <AppText variant="body">{t('relaisBody')}</AppText>
        <View style={styles.buttons}>
          <Button title={t('call')} icon="phoneCall" compact onPress={() => callNumber(RELAIS.phone, RELAIS.name)} style={styles.flex} />
          <Button title={t('sms')} icon="message" variant="secondary" compact onPress={() => sendSms(RELAIS.phone, RELAIS.name)} style={styles.flex} />
        </View>
      </Card>

      <SectionTitle>{t('faqTitle')}</SectionTitle>
      <Card style={styles.faq}>
        {FAQ.map(([q, a], i) => {
          const open = openFaq === i;
          return (
            <View key={q} style={i > 0 && styles.divider}>
              <Pressable
                onPress={() => setOpenFaq(open ? null : i)}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
                style={styles.faqQuestion}>
                <Text style={styles.faqText}>{t(q)}</Text>
                <View style={open && styles.rotated}>
                  <Icon name="chevronDown" color={Brand.muted} size={20} strokeWidth={2.4} />
                </View>
              </Pressable>
              {open && (
                <Animated.View entering={FadeIn.duration(180)}>
                  <AppText variant="small" style={styles.faqAnswer}>
                    {t(a)}
                  </AppText>
                </Animated.View>
              )}
            </View>
          );
        })}
      </Card>

      <SectionTitle>{t('myAccount')}</SectionTitle>
      <Card style={styles.account}>
        <InfoRow first label={t('fullName')} value={profile.name} />
        <InfoRow label={t('phoneLabel')} value={`+261 ${formatPhone(profile.phoneDigits)}`} />
        <InfoRow label={t('cooperative')} value={profile.cooperative} />
        <InfoRow label={t('riceLocation')} value={profile.localite} />
        <InfoRow label={t('varyMyField')} value={`${formatDecimal(profile.area)} ha`} />
      </Card>
      <View style={styles.buttons}>
        <Button title={t('demoReset')} icon="refresh" variant="secondary" compact onPress={confirmReset} style={styles.flex} />
        <Button title={t('logout')} icon="logOut" variant="navy" compact onPress={signOut} style={styles.flex} />
      </View>
      <Text style={styles.version}>Ma-Hery · {t('prototypeVersion')}</Text>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  relais: { gap: 12 },
  relaisHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: Brand.sun, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: BrandFonts.title, fontSize: 18, color: Brand.navy },
  buttons: { flexDirection: 'row', gap: 10 },
  faq: { paddingVertical: 4 },
  divider: { borderTopWidth: 1, borderTopColor: '#eef1f7' },
  faqQuestion: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  faqText: { flex: 1, fontFamily: BrandFonts.semibold, fontSize: 15, color: Brand.navy },
  rotated: { transform: [{ rotate: '180deg' }] },
  faqAnswer: { paddingBottom: 14 },
  account: { paddingVertical: 8 },
  version: { fontFamily: BrandFonts.body, fontSize: 12, color: Brand.placeholder, textAlign: 'center' },
});

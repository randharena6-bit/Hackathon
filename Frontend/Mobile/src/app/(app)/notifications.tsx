import { router, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { NOTIFICATION_ICONS, needLabel, pocketLabel } from '@/components/app/labels';
import { AppScreen, BackHeader } from '@/components/app/screen';
import { AppText, Card, IconTile } from '@/components/app/ui';
import { Brand, BrandFonts } from '@/constants/brand';
import { formatAr, formatRelativeDate, formatTime } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { useMockData } from '@/lib/mock-data';

export default function NotificationsScreen() {
  const { t, lang } = useI18n();
  const { notifications, markAllRead } = useMockData();
  // Les nouvelles notifications restent marquées pendant la visite, puis passent en « lues ».
  const [fresh] = useState(() => new Set(notifications.filter((n) => !n.read).map((n) => n.id)));

  useEffect(() => {
    markAllRead();
  }, [markAllRead, notifications.length]);

  const sorted = [...notifications].sort((a, b) => b.date.getTime() - a.date.getTime());

  return (
    <AppScreen standalone header={<BackHeader title={t('notifications')} fallback="/" />}>
      {sorted.map((n) => {
        const icon = NOTIFICATION_ICONS[n.kind];
        const params = {
          amount: n.amount !== undefined ? formatAr(n.amount) : '',
          mm: n.amount ?? '',
          need: n.need ? t(needLabel(n.need)) : '',
          pocket: n.pocket ? t(pocketLabel(n.pocket)) : '',
        };
        const isNew = fresh.has(n.id);
        return (
          <Card
            key={n.id}
            style={[styles.card, isNew && styles.cardNew]}
            onPress={n.href ? () => router.push(n.href as Href) : undefined}>
            <IconTile icon={icon.icon} tone={icon.tone} size={44} />
            <View style={styles.flex}>
              <View style={styles.titleRow}>
                <AppText variant="h3" style={styles.flex}>
                  {t(n.title, params)}
                </AppText>
                {isNew && <View style={styles.dot} />}
              </View>
              <AppText variant="small">{t(n.body, params)}</AppText>
              <Text style={styles.date}>
                {formatRelativeDate(n.date, lang)} · {formatTime(n.date)}
              </Text>
            </View>
          </Card>
        );
      })}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  card: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  cardNew: { borderColor: '#bfe9cb', backgroundColor: '#fbfffc' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: Brand.green },
  date: { fontFamily: BrandFonts.medium, fontSize: 12, color: Brand.placeholder, marginTop: 6 },
});

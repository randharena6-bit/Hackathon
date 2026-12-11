import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';

export type TimelineStep = { title: string; detail?: string; state: 'done' | 'current' | 'todo' };

/** Chronologie verticale (suivi d'une demande, saison de riz). */
export function Timeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <View>
      {steps.map((step, i) => {
        const last = i === steps.length - 1;
        return (
          <View key={step.title} style={styles.step}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.dot,
                  step.state === 'done' && styles.dotDone,
                  step.state === 'current' && styles.dotCurrent,
                ]}>
                {step.state === 'done' && <Icon name="check" color="#fff" size={15} strokeWidth={3} />}
                {step.state === 'current' && <ActivityIndicator size="small" color={Brand.green} />}
              </View>
              {!last && <View style={[styles.line, step.state === 'done' && styles.lineDone]} />}
            </View>
            <View style={[styles.body, !last && styles.bodySpacing]}>
              <Text style={[styles.title, step.state === 'todo' && styles.titleTodo]}>{step.title}</Text>
              {step.detail ? <Text style={styles.detail}>{step.detail}</Text> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Étapes horizontales de la saison : semis → récolte (carte « Ma saison »). */
export function SeasonStepper({ labels, current, currentHint }: { labels: string[]; current: number; currentHint: string }) {
  return (
    <View style={styles.hRow}>
      {labels.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <View key={label} style={styles.hCol} accessibilityLabel={active ? `${label}, ${currentHint}` : label}>
            <View style={styles.hTrack}>
              <View style={[styles.hHalf, i === 0 && styles.hidden, i <= current && styles.hLineDone]} />
              <View style={[styles.hDot, done && styles.hDotDone, active && styles.hDotCurrent]}>
                {done && <Icon name="check" color="#fff" size={12} strokeWidth={3.4} />}
              </View>
              <View style={[styles.hHalf, i === labels.length - 1 && styles.hidden, i < current && styles.hLineDone]} />
            </View>
            <Text style={[styles.hLabel, active && styles.hLabelCurrent]} numberOfLines={1}>
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 14 },
  rail: { alignItems: 'center', width: 28 },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: Brand.green, borderColor: Brand.green },
  dotCurrent: { borderColor: Brand.green, transform: [{ scale: 1 }] },
  line: { flex: 1, width: 2, backgroundColor: Brand.border, marginVertical: 2 },
  lineDone: { backgroundColor: Brand.green },
  body: { flex: 1, paddingTop: 3 },
  bodySpacing: { paddingBottom: 20 },
  title: { fontFamily: BrandFonts.bold, fontSize: 15.5, color: Brand.navy },
  titleTodo: { color: Brand.muted },
  detail: { fontFamily: BrandFonts.body, fontSize: 13.5, color: Brand.muted, marginTop: 2 },
  hRow: { flexDirection: 'row' },
  hCol: { flex: 1, alignItems: 'center', gap: 8 },
  hTrack: { flexDirection: 'row', alignItems: 'center', height: 24, alignSelf: 'stretch' },
  hHalf: { flex: 1, height: 3, backgroundColor: '#dfe5f1' },
  hidden: { opacity: 0 },
  hDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#dfe5f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hDotDone: { backgroundColor: Brand.green },
  hDotCurrent: { backgroundColor: Brand.surface, borderWidth: 3, borderColor: Brand.green, width: 24, height: 24, borderRadius: 12 },
  hLineDone: { backgroundColor: Brand.green },
  hLabel: { textAlign: 'center', fontFamily: BrandFonts.medium, fontSize: 12.5, color: Brand.muted },
  hLabelCurrent: { fontFamily: BrandFonts.bold, color: Brand.navy },
});

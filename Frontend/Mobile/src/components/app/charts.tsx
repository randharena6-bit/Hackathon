import { useEffect, useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Brand, BrandFonts } from '@/constants/brand';
import type { Light } from '@/lib/mock-data';

const AnimatedPath = Animated.createAnimatedComponent(Path);

const LIGHT_COLORS: Record<Light, [string, string]> = {
  green: [Brand.green, '#b5d84a'],
  orange: ['#f0a531', '#f6cf5b'],
  red: [Brand.red, '#f08a5d'],
};

/** Jauge de pluie (demi-cercle) : valeur en mm, max de l'échelle 300 mm (slide 7). */
export function RainGauge({ value, light, label, max = 300 }: { value: number; light: Light; label: string; max?: number }) {
  const uid = useId().replace(/:/g, '');
  const W = 280;
  const H = 168;
  const r = 112;
  const cx = W / 2;
  const cy = 140;
  const length = Math.PI * r;
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.set(withTiming(Math.min(value / max, 1), { duration: 900, easing: Easing.out(Easing.cubic) }));
  }, [value, max, progress]);

  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - progress.get()) }));
  const [from, to] = LIGHT_COLORS[light];

  return (
    <View style={styles.gauge}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={`g-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={from} />
            <Stop offset="1" stopColor={to} />
          </LinearGradient>
        </Defs>
        <Path d={arc} stroke="rgba(255,255,255,0.16)" strokeWidth={22} strokeLinecap="round" fill="none" />
        <AnimatedPath
          d={arc}
          stroke={`url(#g-${uid})`}
          strokeWidth={22}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${length} ${length}`}
          animatedProps={animatedProps}
        />
      </Svg>
      <Text style={styles.gaugeValue} accessibilityLabel={`${value} ${label}`}>
        {value}
      </Text>
      <Text style={styles.gaugeLabel}>{label}</Text>
    </View>
  );
}

/** Fond bleu avec halo vert, comme les cartes « jauge » et « épargne » des maquettes. */
export function NavyPanel({ children }: { children: React.ReactNode }) {
  const uid = useId().replace(/:/g, '');
  return (
    <View style={styles.panel}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={`p-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={Brand.navy} />
            <Stop offset="1" stopColor="#14287f" />
          </LinearGradient>
          <RadialGradient id={`h-${uid}`} cx="85" cy="12" r="45" gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={Brand.greenBright} stopOpacity={0.35} />
            <Stop offset="1" stopColor={Brand.greenBright} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width="100" height="100" fill={`url(#p-${uid})`} />
        <Rect width="100" height="100" fill={`url(#h-${uid})`} />
      </Svg>
      {children}
    </View>
  );
}

export type DonutSegment = { value: number; color: string };

/** Anneau de répartition (Hery Tahiry : urgence, intrants, projet). */
export function Donut({ segments, size = 132, stroke = 22 }: { segments: DonutSegment[]; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const gap = segments.filter((s) => s.value > 0).length > 1 ? 3 : 0;
  const starts = segments.map((_, i) => segments.slice(0, i).reduce((sum, s) => sum + (s.value / total) * c, 0));
  return (
    <Svg width={size} height={size}>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.12)" strokeWidth={stroke} fill="none" />
      <G transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {segments.map((s, i) => {
          const dash = Math.max((s.value / total) * c - gap, 0);
          return (
            <Circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={r}
              stroke={s.color}
              strokeWidth={stroke}
              fill="none"
              strokeDasharray={`${dash} ${c - dash}`}
              strokeDashoffset={-starts[i]}
            />
          );
        })}
      </G>
    </Svg>
  );
}

export type BarDatum = { label: string; normal: number; measured: number | null; current?: boolean };

/** Pluie mensuelle : barre pâle = normale de la zone, barre pleine = mesure satellite. */
export function RainBars({ data, threshold, max = 300 }: { data: BarDatum[]; threshold?: number; max?: number }) {
  const height = 140;
  return (
    <View>
      <View style={[styles.bars, { height }]}>
        {threshold !== undefined && (
          <View style={[styles.threshold, { bottom: (threshold / max) * height }]} pointerEvents="none" />
        )}
        {data.map((d) => (
          <View key={d.label} style={styles.barCol}>
            <View style={[styles.barNormal, { height: (d.normal / max) * height }]}>
              {d.measured !== null && (
                <View
                  style={[
                    styles.barMeasured,
                    { height: (Math.min(d.measured, max) / max) * height },
                    d.current && styles.barCurrent,
                  ]}
                />
              )}
            </View>
          </View>
        ))}
      </View>
      <View style={styles.barLabels}>
        {data.map((d) => (
          <Text key={d.label} style={[styles.barLabel, d.current && styles.barLabelCurrent]} numberOfLines={1}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderRadius: 24, overflow: 'hidden', padding: 20, boxShadow: '0 12px 28px rgba(10, 26, 99, 0.22)' },
  gauge: { width: '100%', aspectRatio: 280 / 168, alignItems: 'center', justifyContent: 'flex-end' },
  gaugeValue: { fontFamily: BrandFonts.title, fontSize: 64, lineHeight: 72, color: '#fff', marginBottom: 14 },
  gaugeLabel: {
    position: 'absolute',
    left: 0,
    bottom: -6,
    fontFamily: BrandFonts.medium,
    fontSize: 15,
    color: 'rgba(255,255,255,0.88)',
  },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' },
  barNormal: {
    width: '100%',
    maxWidth: 34,
    borderRadius: 8,
    backgroundColor: '#e3e8f3',
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barMeasured: { width: '100%', borderRadius: 8, backgroundColor: Brand.green },
  barCurrent: { backgroundColor: '#5fd47c' },
  threshold: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopWidth: 2,
    borderStyle: 'dashed',
    borderColor: Brand.red,
    zIndex: 1,
  },
  barLabels: { flexDirection: 'row', gap: 10, marginTop: 8 },
  barLabel: { flex: 1, textAlign: 'center', fontFamily: BrandFonts.medium, fontSize: 12, color: Brand.muted },
  barLabelCurrent: { fontFamily: BrandFonts.bold, color: Brand.navy },
});

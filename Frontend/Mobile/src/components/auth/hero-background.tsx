import { useEffect, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Brand } from '@/constants/brand';

type Props = {
  width: number;
  height: number;
  /** Hauteur relative des collines et du soleil (1 = maquette Connexion). */
  hillScale?: number;
};

/** En-tête animé : dégradé bleu, halo vert qui respire, soleil et collines (slide 12). */
export function HeroBackground({ width: w, height: h, hillScale = 1 }: Props) {
  const pulse = useSharedValue(0);
  // Identifiants SVG uniques : plusieurs écrans peuvent être montés en même temps (pile de navigation).
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${name}-${uid}`;
  const k = hillScale;

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 3600, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [pulse]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + pulse.value * 0.45,
    transform: [{ scale: 1 + pulse.value * 0.06 }],
  }));
  const sunGlowStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + pulse.value * 0.4,
    transform: [{ scale: 0.92 + pulse.value * 0.16 }],
  }));

  const sunX = w * 0.885;
  const sunY = h - 100 * k;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={Brand.navy} />
            <Stop offset="1" stopColor="#14257e" />
          </LinearGradient>
        </Defs>
        <Rect width={w} height={h} fill={`url(#${id('sky')})`} />
      </Svg>

      <Animated.View style={[StyleSheet.absoluteFill, haloStyle]}>
        <Svg width={w} height={h}>
          <Defs>
            <RadialGradient id={id('halo')} cx={w * 0.78} cy={h * 0.3} r={w * 0.55} gradientUnits="userSpaceOnUse">
              <Stop offset="0" stopColor={Brand.greenBright} stopOpacity={0.28} />
              <Stop offset="1" stopColor={Brand.greenBright} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={w} height={h} fill={`url(#${id('halo')})`} />
        </Svg>
      </Animated.View>

      <Animated.View
        style={[styles.sunGlow, { left: sunX - 56, top: sunY - 56 }, sunGlowStyle]}
      />

      <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={id('hillBack')} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#1b8a3c" />
            <Stop offset="1" stopColor="#13602c" />
          </LinearGradient>
          <LinearGradient id={id('hillFront')} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#2bd257" />
            <Stop offset="1" stopColor={Brand.green} />
          </LinearGradient>
        </Defs>
        <Circle cx={sunX} cy={sunY} r={31} fill={Brand.sun} />
        <Path
          d={`M0 ${h - 70 * k} C ${w * 0.25} ${h - 150 * k} ${w * 0.55} ${h - 118 * k} ${w * 0.7} ${h - 114 * k} C ${w * 0.85} ${h - 110 * k} ${w * 0.95} ${h - 150 * k} ${w} ${h - 152 * k} L ${w} ${h} L 0 ${h} Z`}
          fill={`url(#${id('hillBack')})`}
          opacity={0.92}
        />
        <Path
          d={`M0 ${h - 42 * k} C ${w * 0.3} ${h - 98 * k} ${w * 0.6} ${h - 70 * k} ${w} ${h - 104 * k} L ${w} ${h} L 0 ${h} Z`}
          fill="#1e9c43"
        />
        <Path
          d={`M0 ${h - 18 * k} C ${w * 0.35} ${h - 58 * k} ${w * 0.7} ${h - 30 * k} ${w} ${h - 64 * k} L ${w} ${h} L 0 ${h} Z`}
          fill={`url(#${id('hillFront')})`}
        />
        <Path
          d={`M0 ${h - 4 * k} C ${w * 0.35} ${h - 40 * k} ${w * 0.7} ${h - 14 * k} ${w} ${h - 44 * k}`}
          stroke="#13602c"
          strokeOpacity={0.35}
          strokeWidth={2}
          fill="none"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  sunGlow: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
  },
});

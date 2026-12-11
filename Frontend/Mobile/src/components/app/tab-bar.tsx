import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useId, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { Icon, type IconName } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';
import { useI18n, type TranslationKey } from '@/lib/i18n';
import { useMockData } from '@/lib/mock-data';

const TABS: Record<string, { icon: IconName; label: TranslationKey }> = {
  index: { icon: 'home', label: 'tabHome' },
  protections: { icon: 'shield', label: 'tabProtections' },
  paiements: { icon: 'card', label: 'tabPayments' },
  aide: { icon: 'help', label: 'tabHelp' },
};

const BAR_HEIGHT = 68;
const BUBBLE = 62;
const MAX_WIDTH = 520;

/** Barre d'onglets Ma-Hery : bleu marine, collines vertes, bulle verte sur l'onglet actif (slide 10). */
export function MaHeryTabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { t } = useI18n();
  const { pendingPayments } = useMockData();
  const [width, setWidth] = useState(0);
  const uid = useId().replace(/:/g, '');
  const x = useSharedValue(0);
  const placed = useRef(false);

  const tabWidth = width / state.routes.length;
  const focusedName = state.routes[state.index]?.name;
  const focusedTab = TABS[focusedName] ?? TABS.index;
  const badge = pendingPayments.length;

  useEffect(() => {
    if (!tabWidth) return;
    const target = state.index * tabWidth + tabWidth / 2 - BUBBLE / 2;
    if (placed.current) x.set(withSpring(target, { damping: 17, stiffness: 190, mass: 0.8 }));
    else {
      x.set(target);
      placed.current = true;
    }
  }, [state.index, tabWidth, x]);

  const bubbleStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.bar} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={styles.barBackground}>
          {width > 0 && (
            <Svg width={width} height={BAR_HEIGHT}>
              <Defs>
                <LinearGradient id={`bar-${uid}`} x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor={Brand.navy} />
                  <Stop offset="1" stopColor="#13287f" />
                </LinearGradient>
                <RadialGradient id={`glow-${uid}`} cx={width * 0.88} cy={BAR_HEIGHT * 0.4} r={width * 0.32} gradientUnits="userSpaceOnUse">
                  <Stop offset="0" stopColor={Brand.greenBright} stopOpacity={0.32} />
                  <Stop offset="1" stopColor={Brand.greenBright} stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Rect width={width} height={BAR_HEIGHT} fill={`url(#bar-${uid})`} />
              <Rect width={width} height={BAR_HEIGHT} fill={`url(#glow-${uid})`} />
              <Path
                d={`M0 ${BAR_HEIGHT - 5} C ${width * 0.3} ${BAR_HEIGHT - 11} ${width * 0.65} ${BAR_HEIGHT - 2} ${width} ${BAR_HEIGHT - 9} L ${width} ${BAR_HEIGHT} L 0 ${BAR_HEIGHT} Z`}
                fill={Brand.green}
              />
            </Svg>
          )}
        </View>

        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = index === state.index;
          const label = t(tab.label);
          const showBadge = route.name === 'paiements' && badge > 0;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={showBadge ? `${label}, ${t('tabBadge', { count: badge })}` : label}
              style={styles.item}>
              <View style={styles.iconSlot}>
                {!focused && <Icon name={tab.icon} color="rgba(255,255,255,0.92)" size={23} strokeWidth={2} />}
                {!focused && showBadge && <Badge count={badge} />}
              </View>
              <Text style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}

        {width > 0 && (
          <Animated.View style={[styles.bubble, bubbleStyle]} pointerEvents="none">
            <Icon name={focusedTab.icon} color="#fff" size={25} strokeWidth={2.2} />
            {focusedName === 'paiements' && badge > 0 && <Badge count={badge} onBubble />}
          </Animated.View>
        )}
      </View>
    </View>
  );
}

function Badge({ count, onBubble }: { count: number; onBubble?: boolean }) {
  return (
    <View style={[styles.badge, onBubble && styles.badgeOnBubble]}>
      <Text style={styles.badgeText}>{count}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { backgroundColor: Brand.background, paddingHorizontal: 14, paddingTop: 30 },
  bar: {
    width: '100%',
    maxWidth: MAX_WIDTH,
    alignSelf: 'center',
    height: BAR_HEIGHT,
    flexDirection: 'row',
    boxShadow: '0 10px 24px rgba(10, 26, 99, 0.28)',
    borderRadius: 24,
  },
  barBackground: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 24, overflow: 'hidden' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 11, gap: 4 },
  iconSlot: { height: 26, justifyContent: 'center' },
  label: { fontFamily: BrandFonts.semibold, fontSize: 12, color: 'rgba(255,255,255,0.85)' },
  labelActive: { fontFamily: BrandFonts.bold, color: '#fff' },
  bubble: {
    position: 'absolute',
    top: -26,
    left: 0,
    width: BUBBLE,
    height: BUBBLE,
    borderRadius: BUBBLE / 2,
    borderWidth: 5,
    borderColor: Brand.background,
    backgroundColor: Brand.greenBright,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 16px rgba(23, 184, 62, 0.35)',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: Brand.red,
    borderWidth: 2,
    borderColor: Brand.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeOnBubble: { top: -4, right: -4, borderColor: Brand.background },
  badgeText: { fontFamily: BrandFonts.bold, fontSize: 10, color: '#fff', lineHeight: 12 },
});

import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/auth/icons';
import { Brand, BrandFonts, BrandTones, type Tone } from '@/constants/brand';

// ─── Textes ───────────────────────────────────────────────────────────────────

type TextVariant = 'display' | 'title' | 'h2' | 'h3' | 'body' | 'bodyStrong' | 'small' | 'caption' | 'overline';

export function AppText({
  variant = 'body',
  style,
  children,
  numberOfLines,
}: {
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  numberOfLines?: number;
}) {
  return (
    <Text style={[text[variant], style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

const text = StyleSheet.create({
  display: { fontFamily: BrandFonts.title, fontSize: 30, lineHeight: 38, color: Brand.navy },
  title: { fontFamily: BrandFonts.title, fontSize: 26, lineHeight: 34, color: Brand.navy },
  h2: { fontFamily: BrandFonts.bold, fontSize: 18, lineHeight: 24, color: Brand.navy },
  h3: { fontFamily: BrandFonts.bold, fontSize: 16, lineHeight: 22, color: Brand.navy },
  body: { fontFamily: BrandFonts.body, fontSize: 15, lineHeight: 21, color: Brand.label },
  bodyStrong: { fontFamily: BrandFonts.semibold, fontSize: 15, lineHeight: 21, color: Brand.navy },
  small: { fontFamily: BrandFonts.body, fontSize: 13.5, lineHeight: 19, color: Brand.muted },
  caption: { fontFamily: BrandFonts.medium, fontSize: 12, lineHeight: 16, color: Brand.muted },
  overline: { fontFamily: BrandFonts.bold, fontSize: 11.5, letterSpacing: 1.2, color: Brand.muted, textTransform: 'uppercase' },
});

// ─── Conteneurs ───────────────────────────────────────────────────────────────

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <AppText variant="h2">{children}</AppText>
      {right}
    </View>
  );
}

// ─── Pastilles, tuiles, puces ─────────────────────────────────────────────────

export function StatusPill({ tone, label, dot = false }: { tone: Tone; label: string; dot?: boolean }) {
  const c = BrandTones[tone];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      {dot && <View style={[styles.pillDot, { backgroundColor: c.fg }]} />}
      <Text style={[styles.pillText, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

export function IconTile({ icon, tone, size = 48 }: { icon: IconName; tone: Tone; size?: number }) {
  const c = BrandTones[tone];
  return (
    <View style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: c.bg }]}>
      <Icon name={icon} color={c.fg} size={size * 0.48} strokeWidth={2.1} />
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
  style,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed, style]}>
      {icon && <Icon name={icon} size={18} color={Brand.navy} strokeWidth={2.2} />}
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<K extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[styles.segment, active && styles.segmentActive]}>
            <Text style={[styles.segmentText, active && styles.segmentTextActive]} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Lignes ───────────────────────────────────────────────────────────────────

export function ListRow({
  icon,
  tone = 'navy',
  title,
  subtitle,
  right,
  onPress,
  divider = false,
  chevron = !!onPress,
}: {
  icon?: IconName;
  tone?: Tone;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
  divider?: boolean;
  chevron?: boolean;
}) {
  const content = (
    <>
      {icon && <IconTile icon={icon} tone={tone} size={46} />}
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.rowSubtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {chevron && <Icon name="chevronRight" size={20} color={Brand.placeholder} strokeWidth={2.4} />}
    </>
  );
  const style = [styles.row, divider && styles.rowDivider];
  if (!onPress) return <View style={style}>{content}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [...style, pressed && styles.rowPressed]}>
      {content}
    </Pressable>
  );
}

export function InfoRow({ label, value, first = false, valueTone }: { label: string; value: string; first?: boolean; valueTone?: Tone }) {
  return (
    <View style={[styles.infoRow, !first && styles.infoDivider]}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, valueTone && { color: BrandTones[valueTone].fg }]}>{value}</Text>
    </View>
  );
}

export function Notice({
  tone = 'navy',
  icon = 'info',
  title,
  children,
  style,
}: {
  tone?: Tone;
  icon?: IconName;
  title?: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const c = BrandTones[tone];
  return (
    <View style={[styles.notice, { backgroundColor: c.bg }, style]}>
      <Icon name={icon} color={c.fg} size={20} strokeWidth={2.2} />
      <View style={styles.flex}>
        {title && <Text style={[styles.noticeTitle, { color: c.fg }]}>{title}</Text>}
        <Text style={styles.noticeBody}>{children}</Text>
      </View>
    </View>
  );
}

// ─── Boutons ──────────────────────────────────────────────────────────────────

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  iconRight,
  loading,
  disabled,
  compact,
  style,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'navy' | 'ghost';
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const color = variant === 'navy' ? '#fff' : Brand.navy;
  return (
    <Pressable
      onPress={onPress}
      disabled={loading || disabled}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled }}
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        buttonVariants[variant],
        pressed && styles.buttonPressed,
        disabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon && <Icon name={icon} color={color} size={compact ? 18 : 22} strokeWidth={2.5} />}
          <Text style={[styles.buttonText, compact && styles.buttonTextCompact, { color }]} numberOfLines={1}>
            {title}
          </Text>
          {iconRight && <Icon name={iconRight} color={color} size={compact ? 18 : 22} strokeWidth={2.5} />}
        </>
      )}
    </Pressable>
  );
}

const buttonVariants = StyleSheet.create({
  primary: { backgroundColor: Brand.greenBright, boxShadow: '0 8px 20px rgba(23, 184, 62, 0.30)' },
  secondary: { backgroundColor: Brand.surface, borderWidth: 1.5, borderColor: Brand.border },
  navy: { backgroundColor: Brand.navy },
  ghost: { backgroundColor: 'transparent' },
});

// ─── Message éphémère ─────────────────────────────────────────────────────────

/** Petit message de confirmation en bas d'écran (« + 3 000 Ar ajoutés »). */
export function useToast(): [ReactNode, (message: string, tone?: Tone) => void] {
  const [toast, setToast] = useState<{ id: number; message: string; tone: Tone } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const show = (message: string, tone: Tone = 'green') => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), message, tone });
    timer.current = setTimeout(() => setToast(null), 2600);
  };

  const node = toast ? (
    <Animated.View
      key={toast.id}
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(200)}
      style={styles.toast}
      pointerEvents="none"
      accessibilityLiveRegion="polite">
      <Icon name={toast.tone === 'red' ? 'alert' : 'checkCircle'} color={toast.tone === 'red' ? '#ff9b90' : Brand.greenSoft} size={20} strokeWidth={2.4} />
      <Text style={styles.toastText}>{toast.message}</Text>
    </Animated.View>
  ) : null;

  return [node, show];
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.995 }] },
  card: {
    backgroundColor: Brand.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e3e8f3',
    padding: 18,
    boxShadow: '0 4px 14px rgba(10, 26, 99, 0.05)',
  },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  pillDot: { width: 7, height: 7, borderRadius: 4 },
  pillText: { fontFamily: BrandFonts.bold, fontSize: 13 },
  tile: { alignItems: 'center', justifyContent: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
  },
  chipSelected: { backgroundColor: Brand.greenBright, borderColor: Brand.greenBright },
  chipText: { fontFamily: BrandFonts.bold, fontSize: 15, color: Brand.navy },
  segmented: { flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: '#e3e8f3' },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 11, paddingHorizontal: 4, borderRadius: 12 },
  segmentActive: { backgroundColor: Brand.surface, boxShadow: '0 2px 8px rgba(10, 26, 99, 0.10)' },
  segmentText: { fontFamily: BrandFonts.bold, fontSize: 14.5, color: '#4b5878' },
  segmentTextActive: { color: Brand.navy },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  rowDivider: { borderTopWidth: 1, borderTopColor: '#e8ecf4' },
  rowPressed: { opacity: 0.7 },
  rowText: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: BrandFonts.bold, fontSize: 16, color: Brand.navy },
  rowSubtitle: { fontFamily: BrandFonts.body, fontSize: 13.5, color: Brand.muted, marginTop: 1 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 12 },
  infoDivider: { borderTopWidth: 1, borderTopColor: '#e8ecf4' },
  infoLabel: { flexShrink: 1, fontFamily: BrandFonts.body, fontSize: 15, color: Brand.label },
  infoValue: { fontFamily: BrandFonts.bold, fontSize: 15, color: Brand.navy, textAlign: 'right' },
  notice: { flexDirection: 'row', gap: 12, padding: 14, borderRadius: 16 },
  noticeTitle: { fontFamily: BrandFonts.bold, fontSize: 14.5, marginBottom: 2 },
  noticeBody: { fontFamily: BrandFonts.body, fontSize: 13.5, lineHeight: 19, color: Brand.label },
  button: {
    minHeight: 54,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
  },
  buttonCompact: { minHeight: 42, borderRadius: 14, paddingHorizontal: 18, gap: 6 },
  buttonPressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  buttonText: { fontFamily: BrandFonts.title, fontSize: 17 },
  buttonTextCompact: { fontSize: 15 },
  disabled: { opacity: 0.5 },
  toast: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: Brand.navy,
    boxShadow: '0 10px 24px rgba(10, 26, 99, 0.3)',
  },
  toastText: { flex: 1, fontFamily: BrandFonts.semibold, fontSize: 14.5, color: '#fff' },
});

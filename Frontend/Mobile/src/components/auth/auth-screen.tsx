import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Brand, BrandFonts } from '@/constants/brand';
import { useI18n, type Lang } from '@/lib/i18n';

import { HeroBackground } from './hero-background';
import { BrandLogo, Icon } from './icons';

const MAX_WIDTH = 520;

type Props = {
  /** Hauteur de l'en-tête bleu (sans la zone de sécurité). */
  heroHeight: number;
  hillScale?: number;
  hero: ReactNode;
  onBack?: () => void;
  children: ReactNode;
};

/** Gabarit commun Connexion / Inscription : en-tête animé + feuille blanche arrondie. */
export function AuthScreen({ heroHeight, hillScale, hero, onBack, children }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const totalHero = heroHeight + insets.top;

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          bounces={false}
          showsVerticalScrollIndicator={false}>
          <View style={{ height: totalHero }}>
            <HeroBackground width={width} height={totalHero} hillScale={hillScale} />
            <View style={[styles.heroContent, { paddingTop: insets.top + 16 }]}>
              <BrandHeader onBack={onBack} />
              {hero}
            </View>
          </View>
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 32 }]}>
            <View style={styles.handle} />
            <View style={styles.sheetInner}>{children}</View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function BrandHeader({ onBack }: { onBack?: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.brandRow}>
      {onBack && (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t('back')}
          hitSlop={8}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Icon name="chevronLeft" color="#fff" size={22} strokeWidth={2.5} />
        </Pressable>
      )}
      <View style={styles.logoShadow}>
        <BrandLogo size={onBack ? 46 : 50} />
      </View>
      <View style={styles.brandText}>
        <Text style={styles.brandName} numberOfLines={1}>
          <Text style={{ color: Brand.greenSoft }}>Ma-</Text>Hery
        </Text>
        <Text style={[styles.brandTagline, onBack && styles.brandTaglineCompact]} numberOfLines={1}>
          {t('brandTagline')}
        </Text>
      </View>
      <LanguageSwitch />
    </View>
  );
}

/** Sélecteur FR | MG. tone="light" pour les écrans sur fond clair. */
export function LanguageSwitch({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const { lang, setLang } = useI18n();
  const options: Lang[] = ['fr', 'mg'];
  const light = tone === 'light';
  return (
    <View style={[styles.langSwitch, light && styles.langSwitchLight]} accessibilityRole="radiogroup">
      {options.map((option) => {
        const active = option === lang;
        return (
          <Pressable
            key={option}
            onPress={() => setLang(option)}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            style={[styles.langOption, active && (light ? styles.langOptionActiveLight : styles.langOptionActive)]}>
            <Text
              style={[
                styles.langText,
                light && styles.langTextLight,
                active && (light ? styles.langTextActiveLight : styles.langTextActive),
              ]}>
              {option.toUpperCase()}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Brand.background },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1, backgroundColor: Brand.navy },
  heroContent: { paddingHorizontal: 22, width: '100%', maxWidth: MAX_WIDTH + 44, alignSelf: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  logoShadow: { borderRadius: 14, boxShadow: '0 6px 18px rgba(34, 196, 71, 0.45)' },
  brandText: { flex: 1, minWidth: 0 },
  brandName: { fontFamily: BrandFonts.title, fontSize: 22, color: '#fff', lineHeight: 28 },
  brandTagline: {
    fontFamily: BrandFonts.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: 'rgba(255,255,255,0.75)',
  },
  brandTaglineCompact: { fontSize: 9.5, letterSpacing: 0.9 },
  langSwitch: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  langSwitchLight: { borderColor: '#dde3ef', backgroundColor: Brand.surface },
  langOptionActiveLight: { backgroundColor: Brand.navy },
  langTextLight: { color: Brand.muted },
  langTextActiveLight: { color: '#fff' },
  langOption: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999 },
  langOptionActive: { backgroundColor: '#fff' },
  langText: { fontFamily: BrandFonts.bold, fontSize: 12, color: '#fff' },
  langTextActive: { color: Brand.navy },
  sheet: {
    flexGrow: 1,
    marginTop: -36,
    backgroundColor: Brand.background,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Brand.border,
    marginBottom: 18,
  },
  sheetInner: { paddingHorizontal: 22, width: '100%', maxWidth: MAX_WIDTH + 44, alignSelf: 'center' },
});

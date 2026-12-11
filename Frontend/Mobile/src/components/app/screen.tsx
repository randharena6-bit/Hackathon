import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LanguageSwitch } from '@/components/auth/auth-screen';
import { BrandLogo, Icon } from '@/components/auth/icons';
import { Brand, BrandFonts } from '@/constants/brand';
import { useI18n } from '@/lib/i18n';

export const CONTENT_MAX_WIDTH = 560;

type Props = {
  /** Bloc pleine largeur collé en haut (en-tête bleu de l'accueil). */
  hero?: ReactNode;
  header?: ReactNode;
  children: ReactNode;
  /** Action principale collée en bas, au-dessus de la barre d'onglets. */
  footer?: ReactNode;
  /** Écran hors onglets : ajoute la marge de sécurité du bas. */
  standalone?: boolean;
  /** Superposé au contenu (message éphémère). */
  overlay?: ReactNode;
};

/** Gabarit des écrans de l'appli : fond clair, contenu centré et défilant. */
export function AppScreen({ hero, header, children, footer, standalone, overlay }: Props) {
  const insets = useSafeAreaInsets();
  const bottom = standalone && !footer ? insets.bottom + 24 : 24;
  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.scroll, { paddingTop: hero ? 0 : insets.top + 12, paddingBottom: bottom }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {hero}
        <View style={styles.inner}>
          {header}
          {children}
        </View>
      </ScrollView>
      {footer && (
        <View style={[styles.footer, standalone && { paddingBottom: insets.bottom + 12 }]}>
          <View style={styles.footerInner}>{footer}</View>
        </View>
      )}
      {overlay}
    </View>
  );
}

/** En-tête « marque » sur fond clair : logo, Ma-Hery, AFG, sélecteur de langue. */
export function BrandBar({ right }: { right?: ReactNode }) {
  const { t } = useI18n();
  return (
    <View style={styles.brandBar}>
      <View style={styles.logoShadow}>
        <BrandLogo size={42} />
      </View>
      <View style={styles.flex}>
        <Text style={styles.brandName} numberOfLines={1}>
          <Text style={{ color: Brand.green }}>Ma-</Text>Hery
        </Text>
        <Text style={styles.brandTagline} numberOfLines={1}>
          {t('brandTagline')}
        </Text>
      </View>
      {right}
      <LanguageSwitch tone="light" />
    </View>
  );
}

/** En-tête d'un écran de détail : bouton retour, titre, sélecteur de langue, statut. */
export function BackHeader({ title, right, fallback }: { title: string; right?: ReactNode; fallback?: Href }) {
  const { t } = useI18n();
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace(fallback ?? '/');
  };
  return (
    <View style={styles.backHeader}>
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t('back')}
        hitSlop={8}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <Icon name="chevronLeft" color={Brand.navy} size={24} strokeWidth={2.5} />
      </Pressable>
      <View style={styles.flex}>
        <Text style={styles.backTitle} numberOfLines={1} accessibilityRole="header">
          {title}
        </Text>
        {right ? <View style={styles.backRight}>{right}</View> : null}
      </View>
      <LanguageSwitch tone="light" />
    </View>
  );
}

/** Grand titre de page sous la barre de marque. */
export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.pageTitle}>
      <Text style={styles.pageTitleText} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Brand.background },
  flex: { flex: 1, minWidth: 0 },
  scroll: { flexGrow: 1 },
  inner: {
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: 20,
    gap: 14,
  },
  footer: {
    backgroundColor: Brand.surface,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#e3e8f3',
    boxShadow: '0 -8px 18px rgba(10, 26, 99, 0.05)',
  },
  footerInner: { width: '100%', maxWidth: CONTENT_MAX_WIDTH - 40, alignSelf: 'center', flexDirection: 'row', gap: 12 },
  brandBar: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  logoShadow: { borderRadius: 12, boxShadow: '0 6px 14px rgba(34, 196, 71, 0.35)' },
  brandName: { fontFamily: BrandFonts.title, fontSize: 21, lineHeight: 26, color: Brand.navy },
  brandTagline: { fontFamily: BrandFonts.semibold, fontSize: 9.5, letterSpacing: 1.4, color: Brand.muted },
  backHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: Brand.surface,
    borderWidth: 1,
    borderColor: '#e3e8f3',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(10, 26, 99, 0.06)',
  },
  pressed: { opacity: 0.7 },
  backTitle: { fontFamily: BrandFonts.title, fontSize: 21, lineHeight: 28, color: Brand.navy },
  backRight: { flexDirection: 'row', marginTop: 2 },
  pageTitle: { gap: 2, marginTop: 4 },
  pageTitleText: { fontFamily: BrandFonts.title, fontSize: 28, lineHeight: 36, color: Brand.navy },
  pageSubtitle: { fontFamily: BrandFonts.body, fontSize: 15, color: Brand.muted },
});

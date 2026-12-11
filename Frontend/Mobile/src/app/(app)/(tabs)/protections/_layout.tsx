import { Stack } from 'expo-router';

import { Brand } from '@/constants/brand';

// L'écran d'accueil de l'onglet reste sous les écrans ouverts depuis un autre onglet (retour cohérent).
export const unstable_settings = { anchor: 'index' };

export default function SectionLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Brand.background } }} />;
}

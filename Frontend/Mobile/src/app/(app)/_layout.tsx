import { Stack } from 'expo-router';

import { Brand } from '@/constants/brand';
import { MockDataProvider } from '@/lib/mock-data';

/** Espace connecté : onglets + écrans plein écran (notifications, reçu). Données de démo en mémoire. */
export default function AppLayout() {
  return (
    <MockDataProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Brand.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="recu/[id]" options={{ presentation: 'modal' }} />
      </Stack>
    </MockDataProvider>
  );
}

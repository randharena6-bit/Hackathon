import { useLocalSearchParams } from 'expo-router';

import { SalamaScreen, type SalamaTab } from '@/components/app/salama-screen';

export default function SalamaRoute() {
  const { tab } = useLocalSearchParams<{ tab?: SalamaTab }>();
  return <SalamaScreen initialTab={tab ?? 'demander'} fallback="/protections" />;
}

import { Tabs } from 'expo-router/js-tabs';

import { MaHeryTabBar } from '@/components/app/tab-bar';
import { Brand } from '@/constants/brand';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <MaHeryTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: Brand.background } }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="protections" />
      <Tabs.Screen name="paiements" />
      <Tabs.Screen name="aide" />
    </Tabs>
  );
}

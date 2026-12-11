import { SalamaScreen } from '@/components/app/salama-screen';

/** « Demander une aide » : la demande Hery Salama, ouverte depuis l'onglet Aide ou l'accueil. */
export default function DemandeRoute() {
  return <SalamaScreen initialTab="demander" fallback="/aide" />;
}

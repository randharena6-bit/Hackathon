import { TahiryScreen } from '@/components/app/tahiry-screen';

/** Hery Tahiry ouvert depuis l'onglet Paiements (même écran, retour vers Paiements). */
export default function EpargneRoute() {
  return <TahiryScreen fallback="/paiements" />;
}

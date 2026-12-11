import { Alert, Linking, Platform } from 'react-native';

/** Ouvre l'appel téléphonique ; sur simulateur ou web, affiche simplement le numéro. */
export async function callNumber(phone: string, title: string) {
  const url = `tel:${phone}`;
  try {
    if (Platform.OS !== 'web' && (await Linking.canOpenURL(url))) {
      await Linking.openURL(url);
      return;
    }
  } catch {
    // pas d'application téléphone : on affiche le numéro
  }
  const pretty = phone.replace(/^\+261(\d{2})(\d{2})(\d{3})(\d{2})$/, '+261 $1 $2 $3 $4');
  if (Platform.OS === 'web') globalThis.alert?.(`${title}\n${pretty}`);
  else Alert.alert(title, pretty);
}

export async function sendSms(phone: string, title: string) {
  try {
    await Linking.openURL(`sms:${phone}`);
  } catch {
    await callNumber(phone, title);
  }
}

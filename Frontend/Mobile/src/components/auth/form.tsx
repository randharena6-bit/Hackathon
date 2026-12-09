import { useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputInstance,
  type TextInputProps,
  type TextStyle,
} from 'react-native';

import { Brand, BrandFonts } from '@/constants/brand';
import { formatPhone, normalizePhone } from '@/lib/validation';

import { Icon, type IconName } from './icons';

export function FieldLabel({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.labelRow}>
      <Text style={styles.label}>{children}</Text>
      {right}
    </View>
  );
}

type TextFieldProps = Omit<TextInputProps, 'style'> & {
  icon?: IconName;
  prefix?: string;
  valid?: boolean;
  invalid?: boolean;
  trailing?: ReactNode;
};

export function TextField({ icon, prefix, valid, invalid, trailing, onFocus, onBlur, ...input }: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View
      style={[
        styles.field,
        focused && styles.fieldFocused,
        invalid && !focused && styles.fieldInvalid,
      ]}>
      {icon && <Icon name={icon} color={focused ? Brand.navy : Brand.muted} />}
      {prefix && <Text style={styles.inputText}>{prefix}</Text>}
      <TextInput
        {...input}
        style={styles.input}
        placeholderTextColor={Brand.placeholder}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
      />
      {valid && <Icon name="check" color={Brand.green} size={24} strokeWidth={2.6} />}
      {trailing}
    </View>
  );
}

type PhoneFieldProps = {
  digits: string;
  onChangeDigits: (digits: string) => void;
  valid: boolean;
  invalid?: boolean;
  /** "split" = boîte +261 séparée (maquette Connexion), "inline" = préfixe dans le champ (Inscription). */
  variant?: 'split' | 'inline';
  label: string;
  onSubmitEditing?: () => void;
};

export function PhoneField({ digits, onChangeDigits, valid, invalid, variant = 'split', label, onSubmitEditing }: PhoneFieldProps) {
  const field = (
    <TextField
      icon="phone"
      prefix={variant === 'inline' ? '+261' : undefined}
      value={formatPhone(digits)}
      onChangeText={(text) => onChangeDigits(normalizePhone(text))}
      keyboardType="phone-pad"
      textContentType="telephoneNumber"
      autoComplete="tel"
      placeholder="34 12 345 67"
      maxLength={14}
      valid={variant === 'split' && valid}
      invalid={invalid}
      accessibilityLabel={label}
      returnKeyType="next"
      onSubmitEditing={onSubmitEditing}
    />
  );
  if (variant === 'inline') return field;
  return (
    <View style={styles.phoneRow}>
      <View style={styles.countryCode}>
        <Text style={styles.countryCodeText}>+261</Text>
      </View>
      <View style={styles.flex}>{field}</View>
    </View>
  );
}

type PinInputProps = {
  value: string;
  onChange: (value: string) => void;
  masked?: boolean;
  label: string;
  autoFocus?: boolean;
  invalid?: boolean;
  onComplete?: () => void;
};

/** Code secret à 4 chiffres : un champ invisible, quatre cases visibles. */
export function PinInput({ value, onChange, masked = true, label, autoFocus, invalid, onComplete }: PinInputProps) {
  const inputRef = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, 3);

  return (
    <Pressable onPress={() => inputRef.current?.focus()} accessibilityLabel={label} style={styles.pinRow}>
      {[0, 1, 2, 3].map((i) => {
        const char = value[i];
        const isActive = focused && i === activeIndex;
        return (
          <View
            key={i}
            style={[styles.pinBox, isActive && styles.fieldFocused, invalid && !focused && styles.fieldInvalid]}>
            {char ? (
              masked ? (
                <View style={styles.pinDot} />
              ) : (
                <Text style={styles.pinDigit}>{char}</Text>
              )
            ) : (
              <View style={[styles.pinDot, styles.pinDotEmpty]} />
            )}
          </View>
        );
      })}
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={(text) => {
          const next = text.replace(/\D/g, '').slice(0, 4);
          onChange(next);
          if (next.length === 4) onComplete?.();
        }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        maxLength={4}
        autoFocus={autoFocus}
        caretHidden
        secureTextEntry={false}
        style={styles.hiddenInput}
        accessibilityLabel={label}
      />
    </Pressable>
  );
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

export function PrimaryButton({ title, onPress, loading, disabled }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={loading || disabled}
      accessibilityRole="button"
      accessibilityState={{ busy: loading, disabled }}
      style={({ pressed }) => [styles.primary, pressed && styles.primaryPressed, disabled && styles.disabled]}>
      {loading ? (
        <ActivityIndicator color={Brand.navy} />
      ) : (
        <>
          <Text style={styles.primaryText}>{title}</Text>
          <Icon name="arrowRight" color={Brand.navy} size={24} strokeWidth={2.4} />
        </>
      )}
    </Pressable>
  );
}

export function LinkLine({ text, link, onPress }: { text: string; link: string; onPress: () => void }) {
  return (
    <View style={styles.linkLine}>
      <Text style={styles.linkText}>{text} </Text>
      <Pressable onPress={onPress} accessibilityRole="link" hitSlop={8}>
        <Text style={styles.link}>{link}</Text>
      </Pressable>
    </View>
  );
}

export function FormMessage({ tone, icon, children }: { tone: 'success' | 'error' | 'muted'; icon?: IconName; children: ReactNode }) {
  const color = tone === 'success' ? '#138a33' : tone === 'error' ? Brand.red : Brand.muted;
  return (
    <View style={styles.message} accessibilityLiveRegion={tone === 'error' ? 'polite' : 'none'}>
      {icon && <Icon name={icon} color={color} size={18} strokeWidth={2.4} />}
      <Text style={[styles.messageText, { color }, tone === 'success' && styles.messageStrong]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    marginTop: 18,
  },
  label: { fontFamily: BrandFonts.semibold, fontSize: 14.5, color: Brand.label },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
  },
  fieldFocused: {
    borderColor: Brand.green,
    borderWidth: 2,
    boxShadow: `0 0 0 4px ${Brand.greenRing}`,
  },
  fieldInvalid: { borderColor: Brand.red },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: BrandFonts.semibold,
    fontSize: 17,
    color: Brand.text,
    paddingVertical: 14,
    // Le cadre vert sert d'indicateur de focus : on retire l'anneau du navigateur (web uniquement).
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null),
  },
  inputText: { fontFamily: BrandFonts.semibold, fontSize: 17, color: Brand.text },
  phoneRow: { flexDirection: 'row', gap: 10 },
  countryCode: {
    minWidth: 68,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countryCodeText: { fontFamily: BrandFonts.bold, fontSize: 17, color: Brand.text },
  pinRow: { flexDirection: 'row', gap: 10 },
  pinBox: {
    flex: 1,
    height: 58,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Brand.border,
    backgroundColor: Brand.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Brand.navy },
  pinDotEmpty: { backgroundColor: Brand.border },
  pinDigit: { fontFamily: BrandFonts.title, fontSize: 22, color: Brand.navy },
  hiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  primary: {
    flex: 1,
    minHeight: 56,
    borderRadius: 16,
    backgroundColor: Brand.greenBright,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    boxShadow: '0 10px 22px rgba(23, 184, 62, 0.32)',
  },
  primaryPressed: { backgroundColor: Brand.green, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.6 },
  primaryText: { fontFamily: BrandFonts.title, fontSize: 18, color: Brand.navy },
  linkLine: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginTop: 22 },
  linkText: { fontFamily: BrandFonts.body, fontSize: 15.5, color: Brand.muted },
  link: {
    fontFamily: BrandFonts.bold,
    fontSize: 15.5,
    color: Brand.navy,
    textDecorationLine: 'underline',
  },
  message: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 },
  messageText: { flex: 1, fontFamily: BrandFonts.medium, fontSize: 14 },
  messageStrong: { fontFamily: BrandFonts.semibold },
});

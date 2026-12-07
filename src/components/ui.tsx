import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, TextStyle, View, ViewStyle, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R, shadow } from '../lib/theme';
import { useStore } from '../lib/store';

export function Screen({ children, scroll = true }: { children: React.ReactNode; scroll?: boolean }) {
  const insets = useSafeAreaInsets();
  if (!scroll) return <View style={[s.screen, { paddingTop: insets.top + 8, backgroundColor: C.bg }]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={[s.screen, { paddingTop: insets.top + 8, paddingBottom: 32, backgroundColor: C.bg }]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

export function LangToggle() {
  const { lang, setSettings } = useStore();
  return (
    <View style={s.seg}>
      {(['zh', 'en'] as const).map((l) => (
        <Pressable key={l} onPress={() => setSettings({ lang: l })} style={[s.segBtn, lang === l && { backgroundColor: C.brand }]} accessibilityRole="button">
          <Text style={[s.segTxt, lang === l && { color: '#fff' }]}>{l === 'zh' ? '中' : 'EN'}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Header({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <View style={s.header}>
      <View style={{ flex: 1 }}>
        <Text style={s.h1}>{title}</Text>
        {sub ? <Text style={s.muted}>{sub}</Text> : null}
      </View>
      {right ?? <LangToggle />}
    </View>
  );
}

export const Card = ({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[s.card, style]}>{children}</View>;

export function Btn({ title, onPress, kind = 'primary', small, disabled, style }: { title: string; onPress?: () => void; kind?: 'primary' | 'soft' | 'ghost' | 'danger' | 'white'; small?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const bg = { primary: C.brand, soft: C.brandSoft, ghost: C.card, danger: '#fdecec', white: '#fff' }[kind];
  const fg = { primary: '#fff', soft: C.brand, ghost: C.ink, danger: C.red, white: C.brand }[kind];
  return (
    <Pressable onPress={disabled ? undefined : onPress} accessibilityRole="button" style={({ pressed }) => [s.btn, small && s.btnSm, { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, kind === 'ghost' && { borderWidth: 1, borderColor: C.line }, style]}>
      <Text style={[s.btnTxt, small && { fontSize: 13 }, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

/** Two-tap delete: works the same on phone and web (Alert does nothing on web). */
export function ConfirmBtn({ title, confirmTitle, onConfirm, small = true }: { title: string; confirmTitle: string; onConfirm: () => void; small?: boolean }) {
  const [armed, setArmed] = useState(false);
  return <Btn small={small} kind="danger" title={armed ? confirmTitle : title} onPress={() => (armed ? onConfirm() : (setArmed(true), setTimeout(() => setArmed(false), 3000)))} />;
}

export function Chip({ label, on, onPress }: { label: string; on?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, { backgroundColor: on ? C.brand : C.chip }]}>
      <Text style={[{ fontSize: 13, fontWeight: '600', color: C.ink }, on && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({ label, value, onChange, step = 1, min = 0 }: { label: string; value: number; onChange: (n: number) => void; step?: number; min?: number }) {
  return (
    <View style={s.stepper}>
      <Text style={s.small}>{label}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Pressable style={[s.stepBtn, { backgroundColor: C.chip }]} onPress={() => onChange(Math.max(min, +(value - step).toFixed(2)))}><Text style={[s.stepTxt, { color: C.brand }]}>−</Text></Pressable>
        <Text style={{ minWidth: 34, textAlign: 'center', fontWeight: '700', color: C.ink }}>{value}</Text>
        <Pressable style={[s.stepBtn, { backgroundColor: C.chip }]} onPress={() => onChange(+(value + step).toFixed(2))}><Text style={[s.stepTxt, { color: C.brand }]}>＋</Text></Pressable>
      </View>
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, numeric, style }: { label?: string; value: string; onChangeText: (s: string) => void; placeholder?: string; numeric?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ gap: 4 }, style]}>
      {label ? <Text style={s.small}>{label}</Text> : null}
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#9aa6a3" keyboardType={numeric ? 'decimal-pad' : 'default'} style={s.input} />
    </View>
  );
}

export function Bar({ ratio, color = C.brand2 }: { ratio: number; color?: string }) {
  return (
    <View style={s.barBg}>
      <View style={[s.barFg, { width: `${Math.min(100, Math.max(0, ratio * 100))}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Row({ label, desc, right, onPress }: { label: string; desc?: string; right?: React.ReactNode; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={s.row}>
      <View style={{ flex: 1, paddingRight: 8 }}>
        <Text style={s.rowLabel}>{label}</Text>
        {desc ? <Text style={s.small}>{desc}</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

export const Toggle = ({ value, onChange, disabled }: { value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) => (
  <Switch value={value} onValueChange={onChange} disabled={disabled} trackColor={{ true: C.brand, false: '#d5dcda' }} thumbColor="#fff" />
);

export const MacroBoxes = ({ p, c, f }: { p: number; c: number; f: number }) => {
  const { t } = useStore();
  return (
    <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
      {[[t('protein'), p], [t('carbs'), c], [t('fat'), f]].map(([l, v]) => (
        <View key={String(l)} style={s.macro}>
          <Text style={s.small}>{l}</Text>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.ink, marginTop: 2 }}>{Math.round(Number(v))} g</Text>
        </View>
      ))}
    </View>
  );
};

export const H2 = ({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) => <Text style={[s.h2, style]}>{children}</Text>;
export const Muted = ({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) => <Text style={[s.muted, style]}>{children}</Text>;

export const s = StyleSheet.create({
  screen: { paddingHorizontal: 16, gap: 14, backgroundColor: C.bg, flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  h1: { fontSize: 26, fontWeight: '800', color: C.ink },
  h2: { fontSize: 18, fontWeight: '800', color: C.ink },
  muted: { color: C.muted, fontSize: 14 },
  small: { color: C.muted, fontSize: 12.5 },
  card: { backgroundColor: C.card, borderRadius: R, padding: 16, ...shadow },
  seg: { flexDirection: 'row', backgroundColor: C.card, borderRadius: 999, padding: 4, borderWidth: 1, borderColor: C.line },
  segBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  segOn: { backgroundColor: C.brand },
  segTxt: { fontWeight: '700', color: C.muted },
  btn: { paddingVertical: 13, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  btnSm: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 10 },
  btnTxt: { fontWeight: '800', fontSize: 15 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: C.chip },
  stepper: { gap: 4, alignItems: 'flex-start' },
  stepBtn: { width: 30, height: 30, borderRadius: 9, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' },
  stepTxt: { fontSize: 16, fontWeight: '800', color: C.brand },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: C.ink, backgroundColor: '#fbfcfc' },
  barBg: { height: 10, borderRadius: 999, backgroundColor: '#edf0ef', overflow: 'hidden', marginTop: 12 },
  barFg: { height: '100%', borderRadius: 999 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  rowLabel: { fontSize: 15, fontWeight: '600', color: C.ink },
  macro: { flex: 1, backgroundColor: '#f4f6f5', borderRadius: 12, padding: 10 },
});

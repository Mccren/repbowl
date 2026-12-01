
import { Text, View } from 'react-native';
import { Btn, Toggle, s } from './ui';
import { useStore } from '../lib/store';

export function HomeModulesEditor() {
  const { t, settings, setSettings } = useStore();
  const mods = settings.homeModules;
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= mods.length) return;
    const next = [...mods];
    [next[i], next[j]] = [next[j], next[i]];
    setSettings({ homeModules: next });
  };
  return (
    <View>
      {mods.map((m, i) => (
        <View key={m.key} style={[s.row, { gap: 6 }]}>
          <Text style={[s.rowLabel, { flex: 1 }]}>{t(`mod_${m.key}`)}</Text>
          <Btn small kind="ghost" title="↑" disabled={i === 0} onPress={() => move(i, -1)} />
          <Btn small kind="ghost" title="↓" disabled={i === mods.length - 1} onPress={() => move(i, 1)} />
          <Toggle value={m.on} onChange={(on) => setSettings({ homeModules: mods.map((x) => (x.key === m.key ? { ...x, on } : x)) })} />
        </View>
      ))}
    </View>
  );
}


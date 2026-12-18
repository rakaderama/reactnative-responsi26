import { FontAwesome5 } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { FilterValue } from './mapShared';

const OPTIONS: {
  value: FilterValue;
  label: string;
  icon: 'layer-group' | 'gas-pump' | 'bolt';
  color: string;
}[] = [
  { value: 'all', label: 'Semua', icon: 'layer-group', color: '#087f82' },
  { value: 'spbu', label: 'SPBU', icon: 'gas-pump', color: '#087f82' },
  { value: 'charger', label: 'Charger', icon: 'bolt', color: '#d98a00' },
];

export function FilterBar({
  value,
  onChange,
  counts,
}: {
  value: FilterValue;
  onChange: (value: FilterValue) => void;
  counts: Record<FilterValue, number>;
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { top: Math.max(insets.top, 8) + 8 }]}
    >
      <View style={styles.bar}>
        {OPTIONS.map((option) => {
          const active = value === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`${option.label}, ${counts[option.value]} lokasi`}
              onPress={() => onChange(option.value)}
              style={({ pressed }) => [
                styles.chip,
                active && { backgroundColor: option.color },
                pressed && styles.pressed,
              ]}
            >
              <FontAwesome5
                name={option.icon}
                size={12}
                color={active ? '#fff' : option.color}
              />
              <Text style={[styles.label, active && styles.labelActive]}>
                {option.label}
              </Text>
              <Text style={[styles.count, active && styles.countActive]}>
                {counts[option.value]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    gap: 6,
    padding: 5,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.96)',
    shadowColor: '#0b2530',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    elevation: 6,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 19,
  },
  pressed: {
    opacity: 0.75,
  },
  label: {
    color: '#35464d',
    fontSize: 13,
    fontWeight: '700',
  },
  labelActive: {
    color: '#fff',
  },
  count: {
    minWidth: 18,
    paddingHorizontal: 5,
    paddingVertical: 1,
    overflow: 'hidden',
    borderRadius: 9,
    backgroundColor: '#eef2f3',
    color: '#5b6b72',
    fontSize: 11,
    fontWeight: '700',
    textAlign: 'center',
  },
  countActive: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    color: '#fff',
  },
});

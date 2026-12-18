import { FontAwesome5 } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export type PlaceKind = 'spbu' | 'charger';

type IconName = ComponentProps<typeof FontAwesome5>['name'];

export const PLACE_KINDS: {
  value: PlaceKind;
  label: string;
  icon: IconName;
  color: string;
  soft: string;
}[] = [
  {
    value: 'spbu',
    label: 'SPBU Bensin',
    icon: 'gas-pump',
    color: '#087f82',
    soft: '#e5f2ef',
  },
  {
    value: 'charger',
    label: 'Charger Kendaraan Listrik',
    icon: 'bolt',
    color: '#d98a00',
    soft: '#fff3d9',
  },
];

// Hanya untuk data lama yang belum punya field `type`.
const CHARGER_PATTERN = /charger|charging|spklu|\bev\b|listrik|baterai/i;

export function isPlaceKind(value: unknown): value is PlaceKind {
  return value === 'spbu' || value === 'charger';
}

/**
 * Pakai field `type` bila ada. Jika tidak ada (data lama),
 * tebak dari nama/deskripsi.
 */
export function resolveKind(
  type: unknown,
  name?: string,
  description?: string,
): PlaceKind {
  if (isPlaceKind(type)) {
    return type;
  }
  return CHARGER_PATTERN.test(`${name ?? ''} ${description ?? ''}`)
    ? 'charger'
    : 'spbu';
}

export function CategoryPicker({
  value,
  onChange,
  compact = false,
}: {
  value: PlaceKind | null;
  onChange: (kind: PlaceKind) => void;
  compact?: boolean;
}) {
  return (
    <View
      style={[styles.row, compact && styles.compactRow]}
      accessibilityRole="radiogroup"
      accessibilityLabel="Kategori lokasi"
    >
      {PLACE_KINDS.map((kind) => {
        const selected = value === kind.value;
        return (
          <Pressable
            key={kind.value}
            accessibilityRole="radio"
            accessibilityLabel={kind.label}
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(kind.value)}
            style={({ pressed }) => [
              styles.option,
              compact && styles.compactOption,
              selected && {
                borderColor: kind.color,
                backgroundColor: kind.soft,
              },
              pressed && styles.pressed,
            ]}
          >
            <View
              style={[
                styles.iconCircle,
                compact && styles.compactIconCircle,
                { backgroundColor: selected ? '#fff' : kind.soft },
              ]}
            >
              <FontAwesome5 name={kind.icon} color={kind.color} size={16} />
            </View>
            <Text
              style={[
                styles.label,
                compact && styles.compactLabel,
                selected && { color: kind.color },
              ]}
              numberOfLines={2}
            >
              {kind.label}
            </Text>
            {selected ? (
              <FontAwesome5
                name="check-circle"
                solid
                color={kind.color}
                size={16}
                style={styles.check}
              />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
    marginVertical: 8,
  },
  compactRow: {
    gap: 8,
    marginVertical: 4,
  },
  option: {
    flex: 1,
    minHeight: 96,
    padding: 12,
    gap: 10,
    borderWidth: 1.5,
    borderColor: '#d9dfe2',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  compactOption: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 6,
  },
  pressed: {
    opacity: 0.7,
  },
  iconCircle: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  compactIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 7,
  },
  label: {
    color: '#35464d',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
  },
  compactLabel: {
    flex: 1,
    paddingRight: 18,
    fontSize: 11,
    lineHeight: 14,
  },
  check: {
    position: 'absolute',
    top: 10,
    right: 10,
  },
});

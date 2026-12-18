import React from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

type FontAwesome5Props = {
  color?: string;
  name: string;
  size?: number;
  style?: StyleProp<TextStyle>;
};

export function FontAwesome5({
  color,
  name,
  size,
  style,
}: FontAwesome5Props) {
  return (
    <Text accessibilityLabel={`Icon ${name}`} style={[{ color, fontSize: size }, style]}>
      {name}
    </Text>
  );
}

export function FontAwesome6({
    color,
    name,
    size,
    style,
}: FontAwesome5Props & { iconStyle?: 'brand' | 'regular' | 'solid' }) {
    return (
      <Text accessibilityLabel={`Icon ${name}`} style={[{ color, fontSize: size }, style]}>
        {name}
      </Text>
    );
}

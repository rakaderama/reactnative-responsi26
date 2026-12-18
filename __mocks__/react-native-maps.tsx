import React, { type PropsWithChildren } from 'react';
import { View, type ViewProps } from 'react-native';

type MapViewProps = PropsWithChildren<
  ViewProps & {
    initialRegion?: object;
    zoomControlEnabled?: boolean;
  }
>;

type MarkerProps = {
  coordinate: {
    latitude: number;
    longitude: number;
  };
  description?: string;
  title?: string;
};

export default function MapView({ children, style }: MapViewProps) {
  return <View style={style}>{children}</View>;
}

export function Marker(_props: MarkerProps) {
  return null;
}

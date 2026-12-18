import React, { type PropsWithChildren } from 'react';
import { View, type ViewProps } from 'react-native';

export function SafeAreaProvider({ children }: PropsWithChildren) {
  return <View>{children}</View>;
}

export function SafeAreaView({
  children,
  ...props
}: PropsWithChildren<ViewProps>) {
  return <View {...props}>{children}</View>;
}

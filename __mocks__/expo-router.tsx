import React, { type ReactNode } from 'react';
import { View } from 'react-native';

type ScreenProps = {
  name: string;
  options?: Record<string, unknown>;
};

const Screen = ({ name }: ScreenProps) => <View testID={`screen-${name}`} />;
const Navigator = ({ children }: { children?: ReactNode }) => (
  <View>{children}</View>
);

export const Stack = Object.assign(Navigator, { Screen });
export const Tabs = Object.assign(Navigator, { Screen });
export const DarkTheme = {};
export const DefaultTheme = {};
export const mockRouter = {
  push: jest.fn(),
  navigate: jest.fn(),
  back: jest.fn(),
};
export const mockLocalSearchParams: Record<string, string> = {};

export function ThemeProvider({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}

export function useRouter() {
  return mockRouter;
}

export function useLocalSearchParams() {
  return mockLocalSearchParams;
}

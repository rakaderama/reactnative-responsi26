import React from 'react';
import { View, type ViewProps } from 'react-native';

type WebViewProps = ViewProps & {
  source?: unknown;
};

export function WebView(props: WebViewProps) {
  return <View style={props.style} />;
}

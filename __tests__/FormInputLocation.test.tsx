import React from 'react';
import { TextInput } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import FormInputLocationScreen from '../src/app/(tabs)/forminputlocation';

jest.mock('../src/components/map/LocationPickerModal', () => {
  const ReactRuntime = require('react');
  const { Pressable, Text } = require('react-native');

  return function MockLocationPickerModal({ visible, onSelect }: {
    visible: boolean;
    onSelect: (location: { latitude: number; longitude: number }) => void;
  }) {
    if (!visible) return null;
    return ReactRuntime.createElement(
      Pressable,
      {
        testID: 'confirm-manual-location',
        onPress: () => onSelect({ latitude: -7.81234567, longitude: 110.36789123 }),
      },
      ReactRuntime.createElement(Text, null, 'Gunakan titik'),
    );
  };
});

test('fills the form with a manually selected map point', async () => {
  let screen: ReactTestRenderer.ReactTestRenderer | undefined;
  await act(async () => {
    screen = ReactTestRenderer.create(<FormInputLocationScreen />);
  });

  try {
    await act(async () => {
      screen!.root
        .findByProps({ accessibilityLabel: 'Letakkan titik secara manual' })
        .props.onPress();
    });
    await act(async () => {
      screen!.root.findByProps({ testID: 'confirm-manual-location' }).props.onPress();
    });

    const coordinateInput = screen!.root
      .findAllByType(TextInput)
      .find((input) => input.props.placeholder.startsWith('Isikan koordinat'));
    const accuracyInput = screen!.root
      .findAllByType(TextInput)
      .find((input) => input.props.placeholder.startsWith('Isikan akurasi'));

    expect(coordinateInput?.props.value).toBe('-7.812346,110.367891');
    expect(accuracyInput?.props.value).toBe('Dipilih manual dari peta');
  } finally {
    await act(async () => {
      screen?.unmount();
    });
  }
});

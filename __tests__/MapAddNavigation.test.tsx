import React from 'react';
import { Pressable, Text } from 'react-native';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { mockRouter } from '../__mocks__/expo-router';
import { useAddLocationNavigation } from '../src/components/use-add-location-navigation';

function AddLocationButton() {
  const onPress = useAddLocationNavigation();

  return (
    <Pressable accessibilityRole="button" onPress={onPress}>
      <Text>Tambah lokasi</Text>
    </Pressable>
  );
}

test('navigates to the location input form when no callback is supplied', async () => {
  mockRouter.push.mockReset();
  let screen: ReactTestRenderer.ReactTestRenderer | undefined;

  try {
    await act(async () => {
      screen = ReactTestRenderer.create(<AddLocationButton />);
    });
    await act(async () => {
      screen!.root.findByProps({ accessibilityRole: 'button' }).props.onPress();
    });

    expect(mockRouter.push).toHaveBeenCalledWith('/forminputlocation');
  } finally {
    await act(async () => {
      screen?.unmount();
    });
  }
});

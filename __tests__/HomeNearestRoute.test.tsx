import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { mockRouter } from '../__mocks__/expo-router';
import { setPointsData } from '../__mocks__/firebase';
import HomeScreen from '../src/app/(tabs)/index';

jest.mock('@expo-google-fonts/cinzel-decorative', () => ({
  CinzelDecorative_900Black: 'CinzelDecorative_900Black',
  useFonts: () => [true],
}));

test('opens the distribution map with the selected nearby location', async () => {
  setPointsData({
    selectedPlace: {
      name: 'SPBU Pilihan',
      description: 'Lokasi uji',
      coordinates: '-7.7829,110.3671',
      type: 'spbu',
    },
  });
  mockRouter.navigate.mockReset();

  let screen: ReactTestRenderer.ReactTestRenderer | undefined;
  try {
    await act(async () => {
      screen = ReactTestRenderer.create(<HomeScreen />);
    });
    await act(async () => {
      screen!.root
        .findByProps({
          accessibilityLabel: 'SPBU Pilihan, jarak 0.0 kilometer',
        })
        .props.onPress();
    });

    expect(mockRouter.navigate).toHaveBeenCalledWith({
      pathname: '/mapwebview',
      params: {
        targetId: 'selectedPlace',
        routeRequestId: expect.any(String),
      },
    });
  } finally {
    await act(async () => {
      screen?.unmount();
    });
    setPointsData(null);
    mockRouter.navigate.mockReset();
  }
});

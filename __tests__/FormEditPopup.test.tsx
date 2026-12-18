import React from 'react';
import { Platform } from 'react-native';
import { ref, update } from 'firebase/database';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { db } from '../src/firebase';
import {
  mockLocalSearchParams,
  mockRouter,
} from '../__mocks__/expo-router';
import FormEditLocationScreen from '../src/app/formeditlocation';

test('shows the web success popup before returning to the location list', async () => {
  const platformDescriptor = Object.getOwnPropertyDescriptor(Platform, 'OS');
  const alertDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'alert');
  const alert = jest.fn();
  Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
  Object.defineProperty(globalThis, 'alert', { configurable: true, value: alert });
  Object.assign(mockLocalSearchParams, {
    id: 'location1',
    name: 'Lokasi Uji',
    description: 'Deskripsi uji',
    coordinates: '-7.8,110.3',
    accuration: '5 m',
  });
  mockRouter.back.mockReset();
  jest.mocked(update).mockResolvedValue(undefined);

  let screen: ReactTestRenderer.ReactTestRenderer | undefined;
  try {
    await act(async () => {
      screen = ReactTestRenderer.create(<FormEditLocationScreen />);
    });
    await act(async () => {
      await screen!.root
        .findByProps({ accessibilityLabel: 'Simpan perubahan' })
        .props.onPress();
    });

    expect(update).toHaveBeenCalledWith(
      ref(db, 'points/location1'),
      {
        name: 'Lokasi Uji',
        description: 'Deskripsi uji',
        coordinates: '-7.8,110.3',
        accuration: '5 m',
        type: 'spbu',
      },
    );
    expect(alert).toHaveBeenCalledWith(
      'Perubahan Disimpan\n\nKategori: SPBU Bensin\nNama: Lokasi Uji\nKoordinat: -7.8,110.3\nAkurasi: 5 m',
    );
    expect(mockRouter.back).toHaveBeenCalledTimes(1);
  } finally {
    await act(async () => {
      screen?.unmount();
    });
    if (platformDescriptor) {
      Object.defineProperty(Platform, 'OS', platformDescriptor);
    } else {
      Reflect.deleteProperty(Platform, 'OS');
    }
    if (alertDescriptor) {
      Object.defineProperty(globalThis, 'alert', alertDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, 'alert');
    }
    Object.keys(mockLocalSearchParams).forEach((key) => {
      delete mockLocalSearchParams[key];
    });
    mockRouter.back.mockReset();
    jest.mocked(update).mockReset();
  }
});

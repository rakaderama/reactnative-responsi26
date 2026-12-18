import React from 'react';
import { Platform, SectionList, Text } from 'react-native';
import { remove } from 'firebase/database';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { setPointsData } from '../__mocks__/firebase';
import LokasiScreen from '../src/app/(tabs)/lokasi';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush }),
}));

test('shows SPBU and charger locations in separate sections, in order', async () => {
  setPointsData({
    charger1: {
      name: 'Charger Uji',
      description: 'Charger',
      coordinates: '-7.8,110.3',
      type: 'charger',
    },
    spbu1: {
      name: 'SPBU Uji',
      description: 'SPBU',
      coordinates: '-7.8,110.3',
      type: 'spbu',
    },
  });

  let screen: ReactTestRenderer.ReactTestRenderer | undefined;
  try {
    await act(async () => {
      screen = ReactTestRenderer.create(<LokasiScreen />);
    });

    const sectionTitles = screen!.root
      .findAllByType(Text)
      .map((text) => text.props.children)
      .filter(
        (children) =>
          children === 'Daftar SPBU' || children === 'Daftar Charger',
      );

    expect(sectionTitles).toEqual(['Daftar SPBU', 'Daftar Charger']);
    const listSections = screen!.root.findByType(SectionList).props.sections;
    expect(
      listSections.map(
        (section: { data: { name?: string }[] }) => section.data[0].name,
      ),
    ).toEqual(['SPBU Uji', 'Charger Uji']);
  } finally {
    await act(async () => {
      screen?.unmount();
    });
    setPointsData(null);
  }
});

test('deletes a location after web confirmation', async () => {
  const platformDescriptor = Object.getOwnPropertyDescriptor(Platform, 'OS');
  const confirmDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'confirm');
  const confirm = jest.fn(() => true);
  Object.defineProperty(Platform, 'OS', { configurable: true, value: 'web' });
  Object.defineProperty(globalThis, 'confirm', {
    configurable: true,
    value: confirm,
  });
  setPointsData({
    location1: {
      name: 'Lokasi Uji',
      description: 'Deskripsi uji',
      coordinates: '-7.8,110.3',
    },
  });
  jest.mocked(remove).mockResolvedValue(undefined);

  let screen: ReactTestRenderer.ReactTestRenderer | undefined;
  try {
    await act(async () => {
      screen = ReactTestRenderer.create(<LokasiScreen />);
    });
    await act(async () => {
      screen!.root
        .findByProps({ accessibilityLabel: 'Hapus lokasi Lokasi Uji' })
        .props.onPress();
      await Promise.resolve();
    });

    expect(confirm).toHaveBeenCalledWith(
      'Apakah Anda yakin ingin menghapus lokasi ini?',
    );
    expect(remove).toHaveBeenCalledTimes(1);
    expect(jest.mocked(remove).mock.calls[0][0]).toMatchObject({
      path: 'points/location1',
    });
  } finally {
    await act(async () => {
      screen?.unmount();
    });
    if (platformDescriptor) {
      Object.defineProperty(Platform, 'OS', platformDescriptor);
    } else {
      Reflect.deleteProperty(Platform, 'OS');
    }
    if (confirmDescriptor) {
      Object.defineProperty(globalThis, 'confirm', confirmDescriptor);
    } else {
      Reflect.deleteProperty(globalThis, 'confirm');
    }
    setPointsData(null);
    jest.mocked(remove).mockReset();
  }
});

test('opens the edit form with the selected location', async () => {
  setPointsData({
    location1: {
      name: 'Lokasi Uji',
      description: 'Deskripsi uji',
      coordinates: '-7.8,110.3',
      accuration: '5 m',
      type: 'spbu',
    },
  });
  mockPush.mockReset();

  let screen: ReactTestRenderer.ReactTestRenderer | undefined;
  try {
    await act(async () => {
      screen = ReactTestRenderer.create(<LokasiScreen />);
    });
    await act(async () => {
      screen!.root
        .findByProps({ accessibilityLabel: 'Edit lokasi Lokasi Uji' })
        .props.onPress();
    });

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/formeditlocation',
      params: {
        id: 'location1',
        name: 'Lokasi Uji',
        description: 'Deskripsi uji',
        coordinates: '-7.8,110.3',
        accuration: '5 m',
        type: 'spbu',
      },
    });
  } finally {
    await act(async () => {
      screen?.unmount();
    });
    setPointsData(null);
    mockPush.mockReset();
  }
});

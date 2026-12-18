import * as Location from 'expo-location';
import { onValue, ref } from 'firebase/database';
import { useCallback, useEffect, useState } from 'react';
import { Linking, Platform } from 'react-native';
import { db } from '../../firebase';
import { resolveKind, type PlaceKind } from '../ui/CategoryPicker';

export type LatLng = { lat: number; lng: number };

export type Place = LatLng & {
  id: string;
  name: string;
  description: string;
  coordinates: string;
  kind: PlaceKind;
};

export type FilterValue = 'all' | PlaceKind;

export type RouteInfo = {
  path: LatLng[];
  distanceKm: number;
  durationMin: number;
};

export type RouteState = {
  status: 'idle' | 'loading' | 'ready' | 'error';
  info?: RouteInfo;
  message?: string;
};

/** Mengubah teks "lat,lng" menjadi koordinat; null jika tidak valid. */
export function parseCoordinates(value?: string): LatLng | null {
  if (!value) {
    return null;
  }
  const [rawLat, rawLng] = value.split(',').map((part) => Number.parseFloat(part.trim()));
  if (!Number.isFinite(rawLat) || !Number.isFinite(rawLng)) {
    return null;
  }
  if (Math.abs(rawLat) > 90 || Math.abs(rawLng) > 180) {
    return null;
  }
  return { lat: rawLat, lng: rawLng };
}

function parsePlaces(data: unknown): Place[] {
  if (typeof data !== 'object' || data === null) {
    return [];
  }

  return Object.entries(data).flatMap(([id, value]) => {
    if (typeof value !== 'object' || value === null) {
      return [];
    }
    const record = value as Record<string, unknown>;
    const coordinates = typeof record.coordinates === 'string' ? record.coordinates : '';
    const position = parseCoordinates(coordinates);
    if (!position) {
      return [];
    }
    const name = typeof record.name === 'string' ? record.name : '';
    const description = typeof record.description === 'string' ? record.description : '';

    return [
      {
        id,
        name: name || 'Tanpa nama',
        description,
        coordinates,
        ...position,
        kind: resolveKind(record.type, name, description),
      },
    ];
  });
}

/** Berlangganan realtime ke `points/` di Firebase. */
export function usePlaces() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const unsubscribe = onValue(
      ref(db, 'points/'),
      (snapshot) => {
        setPlaces(parsePlaces(snapshot.val()));
        setError(false);
        setLoading(false);
      },
      (err) => {
        console.error('Gagal memuat data peta:', err);
        setError(true);
        setLoading(false);
      },
    );
    return () => unsubscribe();
  }, []);

  return { places, loading, error };
}

export async function getUserPosition(): Promise<LatLng> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Izin lokasi ditolak. Aktifkan izin lokasi untuk membuat rute.');
  }
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return { lat: position.coords.latitude, lng: position.coords.longitude };
}

/** Rute mengemudi lewat OSRM (gratis, tanpa API key). */
export async function fetchRoute(from: LatLng, to: LatLng): Promise<RouteInfo> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Layanan rute tidak merespons. Coba lagi sebentar lagi.');
  }
  const data = await response.json();
  const route = data?.routes?.[0];
  if (!route?.geometry?.coordinates) {
    throw new Error('Rute ke lokasi ini tidak ditemukan.');
  }
  const path: LatLng[] = (route.geometry.coordinates as [number, number][]).map(
    ([lng, lat]) => ({ lat, lng }),
  );
  return {
    path,
    distanceKm: route.distance / 1000,
    durationMin: Math.max(1, Math.round(route.duration / 60)),
  };
}

export function useRouteTo() {
  const [route, setRoute] = useState<RouteState>({ status: 'idle' });
  const [origin, setOrigin] = useState<LatLng | null>(null);

  const request = useCallback(async (place: LatLng) => {
    setRoute({ status: 'loading' });
    try {
      const from = await getUserPosition();
      setOrigin(from);
      const info = await fetchRoute(from, place);
      setRoute({ status: 'ready', info });
    } catch (error) {
      setRoute({
        status: 'error',
        message:
          error instanceof Error
            ? error.message
            : 'Gagal membuat rute. Coba lagi.',
      });
    }
  }, []);

  const clear = useCallback(() => {
    setRoute({ status: 'idle' });
    setOrigin(null);
  }, []);

  return { route, origin, request, clear };
}

export function openInGoogleMaps(place: LatLng) {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}&travelmode=driving`;
  if (Platform.OS === 'web') {
    (globalThis as typeof globalThis & {
      open?: (url: string, target?: string, features?: string) => unknown;
    }).open?.(url, '_blank', 'noopener');
    return;
  }
  Linking.openURL(url).catch((error) =>
    console.error('Gagal membuka Google Maps:', error),
  );
}

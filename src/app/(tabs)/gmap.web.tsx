import {
  GoogleMap,
  InfoWindow,
  Marker,
  PolylineF,
  useJsApiLoader,
} from '@react-google-maps/api';
import { onValue, ref } from 'firebase/database';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAddLocationNavigation } from '../../components/use-add-location-navigation';
import { useRouteTo, type LatLng } from '../../components/map/mapShared';
import { db } from '../../firebase';
import { resolveKind, type PlaceKind } from '../../components/ui/CategoryPicker';

type MapPoint = {
  id: string;
  name: string;
  description: string;
  coordinates: string;
  accuration?: string;
  kind: PlaceKind;
  position: google.maps.LatLngLiteral;
};

const mapContainerStyle: CSSProperties = {
  height: '100%',
  width: '100%',
};

const mapCenter: google.maps.LatLngLiteral = {
  lat: -7.7956,
  lng: 110.3695,
};

const ROUTE_ANIMATION_DURATION = 1800;

const fallbackMapUrl =
  'https://maps.google.com/maps?q=-7.7956%2C110.3695&z=13&output=embed';

const popupStyle: CSSProperties = {
  minWidth: 210,
  maxWidth: 280,
  color: '#1f2937',
  fontFamily: 'Arial, sans-serif',
  lineHeight: 1.45,
};

const popupTitleStyle: CSSProperties = {
  color: '#17383a',
  fontSize: 16,
  margin: '0 0 8px',
};

const popupMetaStyle: CSSProperties = {
  margin: '6px 0',
  fontSize: 13,
};

const popupButtonStyle: CSSProperties = {
  display: 'inline-block',
  marginTop: 8,
  padding: '8px 10px',
  borderRadius: 8,
  backgroundColor: '#087f82',
  color: '#fff',
  fontSize: 12,
  fontWeight: 700,
  textDecoration: 'none',
};

const popupSecondaryButtonStyle: CSSProperties = {
  ...popupButtonStyle,
  marginLeft: 8,
  backgroundColor: '#eef4f3',
  color: '#087f82',
};

const popupButtonDisabledStyle: CSSProperties = {
  ...popupButtonStyle,
  border: 0,
  cursor: 'wait',
  opacity: 0.7,
};

const popupErrorStyle: CSSProperties = {
  margin: '8px 0 0',
  color: '#b54743',
  fontSize: 12,
};

export function parseMapPoints(data: unknown): MapPoint[] {
  if (typeof data !== 'object' || data === null) {
    return [];
  }

  return Object.entries(data).flatMap(([id, value]) => {
    if (typeof value !== 'object' || value === null) {
      return [];
    }

    const record = value as Record<string, unknown>;
    if (typeof record.coordinates !== 'string') {
      return [];
    }

    const [lat, lng] = record.coordinates.split(',').map((part) =>
      Number(part.trim()),
    );
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      return [];
    }

    const name = typeof record.name === 'string' ? record.name : 'Lokasi';
    const description =
      typeof record.description === 'string' ? record.description : '';

    return [{
      id,
      name,
      description,
      coordinates: record.coordinates,
      accuration:
        typeof record.accuration === 'string'
          ? record.accuration
          : undefined,
      kind: resolveKind(record.type, name, description),
      position: { lat, lng },
    }];
  });
}

export default function GoogleMapWebScreen({
  onAddLocation,
}: {
  onAddLocation?: () => void;
}) {
  const handleAddLocation = useAddLocationNavigation(onAddLocation);
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;

  return (
    <View style={styles.container}>
      {apiKey ? (
        <GoogleMapWithPoints apiKey={apiKey} />
      ) : (
        <iframe
          title="Google Maps"
          src={fallbackMapUrl}
          style={mapContainerStyle}
          loading="lazy"
        />
      )}
      <TouchableOpacity
        style={styles.fab}
        accessibilityRole="button"
        onPress={handleAddLocation}
        accessibilityLabel="Tambah lokasi dari Google Maps"
      >
        <FontAwesome5 name="plus" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function GoogleMapWithPoints({ apiKey }: { apiKey: string }) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: apiKey,
  });
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null);
  const [dataLoadError, setDataLoadError] = useState(false);
  const { route, origin, request, clear } = useRouteTo();
  const mapRef = useRef<google.maps.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [animatedPath, setAnimatedPath] = useState<LatLng[]>([]);

  useEffect(() => {
    const unsubscribe = onValue(
      ref(db, 'points/'),
      (snapshot) => {
        setPoints(parseMapPoints(snapshot.val()));
        setDataLoadError(false);
      },
      (error) => {
        console.error('Gagal memuat titik Google Maps:', error);
        setDataLoadError(true);
      },
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (route.status !== 'ready' || !route.info) {
      setAnimatedPath([]);
      return;
    }

    const path = route.info.path;
    if (path.length < 2) {
      setAnimatedPath(path);
      return;
    }

    let frame = 0;
    let startedAt: number | null = null;
    let lastProgress = 0;
    const drawRoute = (timestamp: number) => {
      if (startedAt === null) {
        startedAt = timestamp;
      }

      const progress = Math.min(
        (timestamp - startedAt) / ROUTE_ANIMATION_DURATION,
        1,
      );
      if (progress - lastProgress >= 0.015 || progress === 1) {
        const pointCount = Math.max(2, Math.ceil(path.length * progress));
        setAnimatedPath(path.slice(0, pointCount));
        lastProgress = progress;
      }

      if (progress < 1) {
        frame = requestAnimationFrame(drawRoute);
      }
    };

    setAnimatedPath(path.slice(0, 2));
    frame = requestAnimationFrame(drawRoute);

    return () => cancelAnimationFrame(frame);
  }, [route.status, route.info]);

  useEffect(() => {
    if (!mapReady || route.status !== 'ready' || !route.info) {
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    route.info.path.forEach((point) => bounds.extend(point));
    mapRef.current?.fitBounds(bounds, 72);
  }, [mapReady, route.status, route.info]);

  const handleRouteRequest = useCallback(async () => {
    if (!selectedPoint) {
      return;
    }
    setAnimatedPath([]);
    await request(selectedPoint.position);
  }, [request, selectedPoint]);

  const handleMarkerClick = (point: MapPoint) => {
    clear();
    setSelectedPoint(point);
  };

  if (loadError) {
    console.error('Gagal memuat Google Maps JavaScript API:', loadError);
    return (
      <MapMessage message="Google Maps gagal dimuat. Periksa API key, billing, dan domain yang diizinkan." />
    );
  }

  if (!isLoaded) {
    return (
      <View style={styles.messageContainer}>
        <ActivityIndicator size="large" color="#087f82" />
        <Text style={styles.messageText}>Memuat Google Maps...</Text>
      </View>
    );
  }

  if (dataLoadError) {
    return <MapMessage message="Gagal memuat data titik. Periksa koneksi, lalu coba lagi." />;
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={mapCenter}
      zoom={13}
      onLoad={(map) => {
        mapRef.current = map;
        setMapReady(true);
      }}
      onUnmount={() => {
        mapRef.current = null;
        setMapReady(false);
      }}
    >
      {points.map((point) => (
        <Marker
          key={point.id}
          position={point.position}
          title={point.name}
          zIndex={selectedPoint?.id === point.id ? 10 : 1}
          onClick={() => handleMarkerClick(point)}
        />
      ))}
      {origin ? (
        <Marker
          position={origin}
          title="Lokasi Anda"
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: '#2f6fed',
            fillOpacity: 1,
            strokeColor: '#fff',
            strokeWeight: 3,
          }}
          zIndex={20}
        />
      ) : null}
      {route.status === 'ready' && animatedPath.length > 1 ? (
        <PolylineF
          path={animatedPath}
          options={{
            strokeColor: '#087f82',
            strokeOpacity: 0.95,
            strokeWeight: 6,
            zIndex: 5,
          }}
        />
      ) : null}
      {selectedPoint ? (
        <InfoWindow
          position={selectedPoint.position}
          onCloseClick={() => {
            setSelectedPoint(null);
            clear();
          }}
          options={{ disableAutoPan: false, maxWidth: 280 }}
        >
          <div style={popupStyle}>
            <h3 style={popupTitleStyle}>{selectedPoint.name}</h3>
            <p style={popupMetaStyle}>
              <strong>{selectedPoint.kind === 'charger' ? 'Charger Kendaraan Listrik' : 'SPBU Bensin'}</strong>
            </p>
            <p style={popupMetaStyle}>
              {selectedPoint.description || 'Tidak ada deskripsi.'}
            </p>
            <p style={popupMetaStyle}>Koordinat: {selectedPoint.coordinates}</p>
            <p style={popupMetaStyle}>
              Akurasi: {selectedPoint.accuration || 'Belum tersedia'}
            </p>
            {route.status === 'error' ? (
              <p style={popupErrorStyle}>{route.message}</p>
            ) : null}
            <button
              type="button"
              onClick={handleRouteRequest}
              disabled={route.status === 'loading'}
              style={
                route.status === 'loading'
                  ? popupButtonDisabledStyle
                  : popupButtonStyle
              }
            >
              {route.status === 'loading' ? 'Mencari rute...' : 'Tampilkan rute'}
            </button>
            {route.status === 'ready' && route.info ? (
              <p style={popupMetaStyle}>
                Jarak {route.info.distanceKm.toFixed(1)} km · sekitar{' '}
                {route.info.durationMin} menit
              </p>
            ) : null}
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedPoint.position.lat},${selectedPoint.position.lng}&travelmode=driving`}
              target="_blank"
              rel="noopener noreferrer"
              style={popupSecondaryButtonStyle}
            >
              Buka Google Maps
            </a>
          </div>
        </InfoWindow>
      ) : null}
    </GoogleMap>
  );
}

function MapMessage({ message }: { message: string }) {
  return (
    <View style={styles.messageContainer}>
      <Text style={styles.messageText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messageContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  messageText: {
    color: '#475569',
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    left: 20,
    bottom: 20,
    backgroundColor: '#0275d8',
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});

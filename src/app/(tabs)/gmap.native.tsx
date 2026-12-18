import { FontAwesome5 } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { FilterBar } from '../../components/map/FilterBar';
import {
  usePlaces,
  useRouteTo,
  type FilterValue,
  type Place,
} from '../../components/map/mapShared';
import { PlaceSheet } from '../../components/map/PlaceSheet';
import { PLACE_KINDS } from '../../components/ui/CategoryPicker';

const INITIAL_REGION = {
  latitude: -7.7956,
  longitude: 110.3695,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function GoogleMapScreen() {
  const { places, loading, error } = usePlaces();
  const { route, origin, request, clear } = useRouteTo();
  const [filter, setFilter] = useState<FilterValue>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [trackViews, setTrackViews] = useState(true);
  const [locationGranted, setLocationGranted] = useState(false);
  const mapRef = useRef<MapView | null>(null);

  const visible = useMemo(
    () => (filter === 'all' ? places : places.filter((place) => place.kind === filter)),
    [places, filter],
  );
  const counts = useMemo<Record<FilterValue, number>>(
    () => ({
      all: places.length,
      spbu: places.filter((place) => place.kind === 'spbu').length,
      charger: places.filter((place) => place.kind === 'charger').length,
    }),
    [places],
  );
  const selected = visible.find((place) => place.id === selectedId) ?? null;

  useEffect(() => {
    Location.getForegroundPermissionsAsync()
      .then(({ status }) => setLocationGranted(status === 'granted'))
      .catch(() => setLocationGranted(false));
  }, []);

  // Marker kustom perlu dirender ulang sebentar saat tampilannya berubah.
  useEffect(() => {
    setTrackViews(true);
    const timer = setTimeout(() => setTrackViews(false), 700);
    return () => clearTimeout(timer);
  }, [visible.length, filter, selectedId]);

  useEffect(() => {
    if (route.status === 'ready' && route.info) {
      setLocationGranted(true);
      mapRef.current?.fitToCoordinates(
        route.info.path.map((point) => ({ latitude: point.lat, longitude: point.lng })),
        {
          edgePadding: { top: 120, right: 60, bottom: 320, left: 60 },
          animated: true,
        },
      );
    }
  }, [route.status, route.info]);

  const handleSelect = (place: Place) => {
    clear();
    setSelectedId(place.id);
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={INITIAL_REGION}
        showsUserLocation={locationGranted}
        toolbarEnabled={false}
        onPress={() => {
          setSelectedId(null);
          clear();
        }}
      >
        {visible.map((place) => {
          const meta = PLACE_KINDS.find((kind) => kind.value === place.kind) ?? PLACE_KINDS[0];
          const active = place.id === selectedId;
          return (
            <Marker
              key={place.id}
              coordinate={{ latitude: place.lat, longitude: place.lng }}
              anchor={{ x: 0.5, y: 1 }}
              tracksViewChanges={trackViews}
              onPress={() => handleSelect(place)}
              zIndex={active ? 10 : 1}
            >
              <View style={styles.pinWrap}>
                <View
                  style={[
                    styles.pin,
                    { backgroundColor: meta.color },
                    active && styles.pinActive,
                  ]}
                >
                  <FontAwesome5 name={meta.icon} color="#fff" size={active ? 18 : 15} />
                </View>
                <View style={[styles.pinTip, { borderTopColor: meta.color }]} />
              </View>
            </Marker>
          );
        })}
        {route.status === 'ready' && route.info ? (
          <Polyline
            coordinates={route.info.path.map((point) => ({
              latitude: point.lat,
              longitude: point.lng,
            }))}
            strokeColor="#087f82"
            strokeWidth={6}
          />
        ) : null}
        {origin && route.status === 'ready' ? (
          <Marker
            coordinate={{ latitude: origin.lat, longitude: origin.lng }}
            title="Lokasi Anda"
            pinColor="#2f6fed"
          />
        ) : null}
      </MapView>

      <FilterBar value={filter} onChange={setFilter} counts={counts} />

      {loading ? (
        <View style={styles.toast}>
          <ActivityIndicator size="small" color="#087f82" />
          <Text style={styles.toastText}>Memuat data lokasi...</Text>
        </View>
      ) : error ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>Gagal memuat data lokasi dari Firebase.</Text>
        </View>
      ) : places.length === 0 ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>Belum ada lokasi untuk ditampilkan.</Text>
        </View>
      ) : null}

      <PlaceSheet
        place={selected}
        route={route}
        onRoute={(place) => request(place)}
        onClearRoute={clear}
        onClose={() => {
          setSelectedId(null);
          clear();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#e8eef0',
  },
  map: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  pinWrap: {
    alignItems: 'center',
  },
  pin: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 18,
  },
  pinActive: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  pinTip: {
    marginTop: -2,
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  toast: {
    position: 'absolute',
    top: 96,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.96)',
    elevation: 5,
  },
  toastText: {
    color: '#35464d',
    fontSize: 12,
    fontWeight: '600',
  },
});

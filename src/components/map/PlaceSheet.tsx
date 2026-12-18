import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PLACE_KINDS } from '../ui/CategoryPicker';
import { openInGoogleMaps, type Place, type RouteState } from './mapShared';

export function PlaceSheet({
  place,
  route,
  onRoute,
  onClearRoute,
  onClose,
}: {
  place: Place | null;
  route: RouteState;
  onRoute: (place: Place) => void;
  onClearRoute: () => void;
  onClose: () => void;
}) {
  const slide = useRef(new Animated.Value(0)).current;
  const placeId = place?.id;

  useEffect(() => {
    if (!placeId) {
      return;
    }
    slide.setValue(0);
    Animated.spring(slide, {
      toValue: 1,
      friction: 9,
      tension: 70,
      useNativeDriver: true,
    }).start();
  }, [placeId, slide]);

  if (!place) {
    return null;
  }

  const meta = PLACE_KINDS.find((kind) => kind.value === place.kind) ?? PLACE_KINDS[0];
  const loading = route.status === 'loading';

  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          opacity: slide,
          transform: [
            {
              translateY: slide.interpolate({
                inputRange: [0, 1],
                outputRange: [40, 0],
              }),
            },
          ],
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.iconCircle, { backgroundColor: meta.soft }]}>
          <FontAwesome5 name={meta.icon} color={meta.color} size={18} />
        </View>
        <View style={styles.headerCopy}>
          <Text style={[styles.kind, { color: meta.color }]}>{meta.label}</Text>
          <Text style={styles.name} numberOfLines={2}>
            {place.name}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup detail lokasi"
          onPress={onClose}
          hitSlop={10}
          style={styles.close}
        >
          <FontAwesome5 name="times" color="#5b6b72" size={14} />
        </Pressable>
      </View>

      {place.description ? (
        <Text style={styles.description} numberOfLines={3}>
          {place.description}
        </Text>
      ) : null}

      <View style={styles.coordinates}>
        <FontAwesome5 name="crosshairs" color="#819097" size={12} />
        <Text style={styles.coordinatesText}>{place.coordinates}</Text>
      </View>

      {route.status === 'ready' && route.info ? (
        <View style={styles.routeInfo}>
          <FontAwesome5 name="route" color="#087f82" size={14} />
          <Text style={styles.routeText}>
            {route.info.distanceKm.toFixed(1)} km · sekitar {route.info.durationMin} menit
          </Text>
          <Pressable accessibilityRole="button" onPress={onClearRoute} hitSlop={8}>
            <Text style={styles.routeClear}>Hapus rute</Text>
          </Pressable>
        </View>
      ) : null}

      {route.status === 'error' ? (
        <Text style={styles.routeError}>{route.message}</Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tampilkan rute ke ${place.name}`}
          accessibilityState={{ busy: loading }}
          disabled={loading}
          onPress={() => onRoute(place)}
          style={({ pressed }) => [styles.primary, pressed && styles.pressed]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <FontAwesome5 name="route" color="#fff" size={14} />
          )}
          <Text style={styles.primaryText}>
            {loading ? 'Mencari rute...' : 'Rute di peta'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Buka ${place.name} di Google Maps`}
          onPress={() => openInGoogleMaps(place)}
          style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}
        >
          <FontAwesome5 name="directions" color="#087f82" size={14} />
          <Text style={styles.secondaryText}>Google Maps</Text>
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    maxWidth: 520,
    alignSelf: 'center',
    width: '100%',
    padding: 16,
    borderRadius: 22,
    backgroundColor: '#fff',
    shadowColor: '#0b2530',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  headerCopy: {
    flex: 1,
  },
  kind: {
    fontSize: 12,
    fontWeight: '700',
  },
  name: {
    marginTop: 2,
    color: '#20272b',
    fontSize: 17,
    fontWeight: '700',
  },
  close: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: '#eef2f3',
  },
  description: {
    marginTop: 12,
    color: '#5b6b72',
    fontSize: 13,
    lineHeight: 19,
  },
  coordinates: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coordinatesText: {
    color: '#5b6b72',
    fontSize: 12,
  },
  routeInfo: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#e5f2ef',
  },
  routeText: {
    flex: 1,
    color: '#153c39',
    fontSize: 13,
    fontWeight: '700',
  },
  routeClear: {
    color: '#b54743',
    fontSize: 12,
    fontWeight: '700',
  },
  routeError: {
    marginTop: 10,
    color: '#b54743',
    fontSize: 12,
    lineHeight: 17,
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 10,
  },
  primary: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 14,
    backgroundColor: '#087f82',
  },
  primaryText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  secondary: {
    flex: 1,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#087f82',
    borderRadius: 14,
  },
  secondaryText: {
    color: '#087f82',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.75,
  },
});

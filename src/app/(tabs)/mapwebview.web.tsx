import { type CSSProperties, useEffect, useState } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAddLocationNavigation } from '../../components/use-add-location-navigation';

const webmap = require('../../../assets/html/map.html');

const mapStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  border: 0,
};

export default function MapWebViewScreen({
  onAddLocation,
}: {
  onAddLocation?: () => void;
}) {
  const handleAddLocation = useAddLocationNavigation(onAddLocation);
  const [isLoading, setIsLoading] = useState(true);
  const { targetId, routeRequestId } = useLocalSearchParams<{
    targetId?: string | string[];
    routeRequestId?: string | string[];
  }>();
  const routeTargetId = Array.isArray(targetId) ? targetId[0] : targetId;
  const requestId = Array.isArray(routeRequestId)
    ? routeRequestId[0]
    : routeRequestId;
  const mapBaseUrl = String(webmap);
  const mapSource = routeTargetId
    ? `${mapBaseUrl}${mapBaseUrl.includes('?') ? '&' : '?'}targetId=${encodeURIComponent(routeTargetId)}`
    : mapBaseUrl;
  const iframeKey = `${routeTargetId ?? 'distribution-map'}:${requestId ?? ''}`;

  useEffect(() => {
    setIsLoading(true);
  }, [routeTargetId, requestId]);

  // Menyamakan perilaku postMessage dari map.html seperti di versi native (WebView)
  useEffect(() => {
    const handleMessage = (event: { source: unknown; data: unknown }) => {
      try {
        const message =
          typeof event.data === 'string' ? JSON.parse(event.data) : event.data;

        if (message?.type === 'open' && typeof message.url === 'string') {
          Linking.openURL(message.url).catch((error) =>
            console.error('Gagal membuka tautan:', error),
          );
        }
      } catch {
        // Abaikan pesan yang bukan JSON.
      }
    };

    const messageTarget = globalThis as unknown as {
      addEventListener: (
        type: 'message',
        listener: (event: { source: unknown; data: unknown }) => void,
      ) => void;
      removeEventListener: (
        type: 'message',
        listener: (event: { source: unknown; data: unknown }) => void,
      ) => void;
    };

    messageTarget.addEventListener('message', handleMessage);
    return () => messageTarget.removeEventListener('message', handleMessage);
  }, []);

  return (
    <View style={styles.container}>
      <iframe
        key={iframeKey}
        title="Peta Lokasi"
        src={mapSource}
        style={mapStyle}
        allow="geolocation"
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setIsLoading(false)}
      />
      {isLoading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#087f82" />
        </View>
      )}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={handleAddLocation}
        accessibilityRole="button"
        accessibilityLabel="Tambah lokasi dari peta"
      >
        <FontAwesome5 name="plus" size={16} color="#fff" />
        <Text style={styles.fabText}>Tambah lokasi</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e8eef0',
  },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8eef0',
  },
  fab: {
    position: 'absolute',
    right: 16,
    top: 70,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: '#087f82',
    borderRadius: 23,
    elevation: 8,
    shadowColor: '#0b2530',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
  },
  fabPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  fabText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
});
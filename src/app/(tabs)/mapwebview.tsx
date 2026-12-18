
import { useEffect, useRef } from 'react';
import { FontAwesome5 } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Alert,
  Linking,
  PermissionsAndroid,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { useAddLocationNavigation } from '../../components/use-add-location-navigation';

const webmap = require('../../../assets/html/map.html');

export default function MapWebViewScreen({
  onAddLocation,
}: {
  onAddLocation?: () => void;
}) {
  const handleAddLocation = useAddLocationNavigation(onAddLocation);
  const webViewRef = useRef<InstanceType<typeof WebView>>(null);

  const { targetId, routeRequestId } = useLocalSearchParams<{
    targetId?: string | string[];
    routeRequestId?: string | string[];
  }>();

  const routeTargetId = Array.isArray(targetId)
    ? targetId[0]
    : targetId;

  const requestId = Array.isArray(routeRequestId)
    ? routeRequestId[0]
    : routeRequestId;

  const routeScript = routeTargetId
    ? `window.routeToPlace && window.routeToPlace(${JSON.stringify(routeTargetId)}); true;`
    : undefined;

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Izin Lokasi Peta',
        message:
          'Aplikasi memerlukan akses lokasi untuk menampilkan rute menuju titik tujuan.',
        buttonPositive: 'Izinkan',
        buttonNegative: 'Batal',
      },
    ).catch((error) =>
      console.error('Gagal meminta izin lokasi:', error),
    );
  }, []);

  // Menjalankan pencarian SPBU dan charger dari dalam WebView
  const handleNearbyFacilities = () => {
    webViewRef.current?.injectJavaScript(`
      if (typeof window.findNearbyFacilities === 'function') {
        window.findNearbyFacilities();
      } else {
        window.ReactNativeWebView.postMessage(
          JSON.stringify({
            type: 'error',
            message: 'Fitur pencarian fasilitas belum tersedia pada peta.'
          })
        );
      }
      true;
    `);
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);

      if (message?.type === 'open' && typeof message.url === 'string') {
        Linking.openURL(message.url).catch((error) =>
          console.error('Gagal membuka tautan:', error),
        );
      }

      if (message?.type === 'error') {
        Alert.alert(
          'Pencarian Fasilitas',
          message.message || 'Terjadi kesalahan saat mencari fasilitas.'
        );
      }

      if (message?.type === 'nearby-result') {
        Alert.alert(
          'Fasilitas Terdekat',
          message.message || 'Pencarian fasilitas selesai.'
        );
      }
    } catch {
      // Abaikan pesan yang bukan JSON.
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        key={`${routeTargetId ?? 'distribution-map'}:${requestId ?? ''}`}
        style={styles.webView}
        containerStyle={styles.webView}
        source={webmap}
        injectedJavaScript={routeScript}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        geolocationEnabled
        allowFileAccess
        setSupportMultipleWindows={false}
        onMessage={handleMessage}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#087f82" />
          </View>
        )}
      />

      {/* Tombol pencarian fasilitas terdekat */}
      <Pressable
        style={({ pressed }) => [
          styles.nearbyFab,
          pressed && styles.fabPressed,
        ]}
        onPress={handleNearbyFacilities}
        accessibilityRole="button"
        accessibilityLabel="Cari SPBU dan charger terdekat"
      >
        <FontAwesome5 name="charging-station" size={16} color="#fff" />
        <Text style={styles.fabText}>
          SPBU & Charger Terdekat
        </Text>
      </Pressable>

      {/* Tombol tambah lokasi */}
      <Pressable
        style={({ pressed }) => [
          styles.fab,
          pressed && styles.fabPressed,
        ]}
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
  webView: {
    flex: 1,
  },
  loading: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8eef0',
  },

  // Tombol fasilitas terdekat di bagian atas peta
  nearbyFab: {
    position: 'absolute',
    right: 16,
    top: 16,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: '#145da0',
    borderRadius: 23,
    elevation: 8,
    shadowColor: '#0b2530',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
  },

  // Tombol tambah lokasi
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

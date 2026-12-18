import { FontAwesome5 } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

const pickerHtml = require('../../../assets/html/location-picker.html');

type LocationPickerModalProps = {
  visible: boolean;
  onCancel: () => void;
  onSelect: (location: { latitude: number; longitude: number }) => void;
};

export default function LocationPickerModal({
  visible,
  onCancel,
  onSelect,
}: LocationPickerModalProps) {
  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const message: unknown = JSON.parse(event.nativeEvent.data);
      if (typeof message !== 'object' || message === null) return;

      const selection = message as {
        type?: unknown;
        latitude?: unknown;
        longitude?: unknown;
      };
      if (
        selection.type !== 'locationSelected' ||
        typeof selection.latitude !== 'number' ||
        typeof selection.longitude !== 'number' ||
        !Number.isFinite(selection.latitude) ||
        !Number.isFinite(selection.longitude) ||
        Math.abs(selection.latitude) > 90 ||
        Math.abs(selection.longitude) > 180
      ) {
        return;
      }

      onSelect({
        latitude: selection.latitude,
        longitude: selection.longitude,
      });
    } catch (error) {
      console.error('Gagal membaca titik lokasi pilihan:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      onRequestClose={onCancel}
      presentationStyle="fullScreen"
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.title}>Letakkan titik lokasi</Text>
            <Text style={styles.subtitle}>Pilih titik di peta, tanpa harus berada di sana.</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tutup pemilihan titik"
            onPress={onCancel}
            style={styles.closeButton}
          >
            <FontAwesome5 name="times" size={16} color="#35464d" />
          </Pressable>
        </View>
        <WebView
          source={pickerHtml}
          originWhitelist={['*']}
          javaScriptEnabled
          onMessage={handleMessage}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f8f7',
  },
  header: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    color: '#26343b',
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 3,
    color: '#65747b',
    fontSize: 12,
  },
  closeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    backgroundColor: '#e9eff0',
  },
});

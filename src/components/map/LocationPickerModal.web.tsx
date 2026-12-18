import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useRef, type CSSProperties } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

const pickerHtml = require('../../../assets/html/location-picker.html');

type LocationPickerModalProps = {
  visible: boolean;
  onCancel: () => void;
  onSelect: (location: { latitude: number; longitude: number }) => void;
};

type MessageEventLike = {
  source: unknown;
  data: unknown;
};

type FrameWithWindow = HTMLIFrameElement & {
  contentWindow: object | null;
};

const mapStyle: CSSProperties = {
  width: '100%',
  height: '100%',
  border: 0,
};

function parseSelection(data: unknown) {
  try {
    const message = typeof data === 'string' ? JSON.parse(data) : data;
    if (typeof message !== 'object' || message === null) return null;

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
      return null;
    }

    return {
      latitude: selection.latitude,
      longitude: selection.longitude,
    };
  } catch {
    return null;
  }
}

export default function LocationPickerModal({
  visible,
  onCancel,
  onSelect,
}: LocationPickerModalProps) {
  const iframeRef = useRef<FrameWithWindow | null>(null);

  useEffect(() => {
    if (!visible) return;

    const handleMessage = (event: MessageEventLike) => {
      if (!iframeRef.current?.contentWindow || event.source !== iframeRef.current.contentWindow) {
        return;
      }

      const selection = parseSelection(event.data);
      if (selection) onSelect(selection);
    };

    const messageTarget = globalThis as typeof globalThis & {
      addEventListener: (
        type: 'message',
        listener: (event: MessageEventLike) => void,
      ) => void;
      removeEventListener: (
        type: 'message',
        listener: (event: MessageEventLike) => void,
      ) => void;
    };
    messageTarget.addEventListener('message', handleMessage);
    return () => messageTarget.removeEventListener('message', handleMessage);
  }, [visible, onSelect]);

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
        <iframe
          ref={(element) => {
            iframeRef.current = element as FrameWithWindow | null;
          }}
          title="Pilih titik lokasi"
          src={pickerHtml}
          style={mapStyle}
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

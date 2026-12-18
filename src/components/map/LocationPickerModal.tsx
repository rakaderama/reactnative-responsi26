import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

type LocationPickerModalProps = {
  visible: boolean;
  onCancel: () => void;
  onSelect: (location: { latitude: number; longitude: number }) => void;
};

export default function LocationPickerModal({
  visible,
  onCancel,
}: LocationPickerModalProps) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onCancel}>
      <View style={styles.container}>
        <Text style={styles.message}>Pemilihan titik peta tidak tersedia pada platform ini.</Text>
        <Pressable accessibilityRole="button" onPress={onCancel} style={styles.button}>
          <Text style={styles.buttonText}>Tutup</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: '#f6f8f7',
  },
  message: {
    color: '#35464d',
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#087f82',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});

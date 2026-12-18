import { StyleSheet, Text, View } from 'react-native';

export default function GoogleMapsFallback() {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>Google Maps tidak tersedia di platform ini.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    color: '#475569',
    textAlign: 'center',
  },
});

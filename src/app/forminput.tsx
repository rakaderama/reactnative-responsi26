import { FontAwesome5 } from '@expo/vector-icons';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  Pressable,
} from 'react-native';

function FormInputScreen({ onBack }: { onBack: () => void }) {
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Kembali"
          accessibilityRole="button"
          onPress={onBack}
          style={styles.backButton}
        >
          <FontAwesome5 name="arrow-left" color="#263940" size={18} />
        </Pressable>
        <Text style={styles.headerTitle}>Form Input</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Data Mahasiswa</Text>
        <Text style={styles.description}>
          Lengkapi informasi mahasiswa pada formulir berikut.
        </Text>
        <View style={styles.field}>
          <Text style={styles.label}>Nama lengkap</Text>
          <TextInput
            accessibilityLabel="Nama lengkap"
            autoCapitalize="words"
            placeholder="Masukkan nama lengkap"
            placeholderTextColor="#9aa6ab"
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>NIM</Text>
          <TextInput
            accessibilityLabel="NIM"
            autoCapitalize="characters"
            placeholder="Masukkan NIM"
            placeholderTextColor="#9aa6ab"
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Kelas</Text>
          <TextInput
            accessibilityLabel="Kelas"
            placeholder="Masukkan kelas"
            placeholderTextColor="#9aa6ab"
            style={styles.input}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e3e8ea',
  },
  backButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#263940',
    fontSize: 17,
    fontWeight: '600',
    marginLeft: 8,
  },
  content: {
    padding: 22,
  },
  title: {
    color: '#1e3038',
    fontSize: 23,
    fontWeight: '700',
  },
  description: {
    color: '#728087',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 24,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    color: '#34464e',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#dce4e6',
    borderRadius: 10,
    color: '#263940',
    fontSize: 14,
    backgroundColor: '#fbfcfc',
  },
});

export default FormInputScreen;

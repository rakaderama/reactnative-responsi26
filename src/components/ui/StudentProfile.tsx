import { FontAwesome5 } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

export function StudentProfile() {
  return (
    <View style={styles.card}>
      <Text style={styles.welcome}>Selamat Datang! 👋</Text>
      <Text style={styles.intro}>Berikut informasi akademik Anda</Text>
      <View style={styles.fields}>
        <ProfileField icon="user" label="Nama" value="Raka Derama Meikal" />
        <ProfileField icon="id-card" label="NIM" value="24/533597/SV/23921" />
        <ProfileField icon="users" label="Kelas" value="B" />
        <ProfileField
          icon="book-open"
          label="Mata Kuliah"
          value="Praktikum Pemrograman Geospasial Perangkat Bergerak Lanjut"
        />
        <ProfileField
          icon="laptop"
          label="Aplikasi"
          value="Aplikasi berjalan di Android dan web"
          last
        />
      </View>
    </View>
  );
}

function ProfileField({
  icon,
  label,
  value,
  last = false,
}: {
  icon: string;
  label: string;
  value: string;
  last?: boolean;
}) {
  return (
    <View style={[styles.field, last && styles.lastField]}>
      <View style={styles.icon}>
        <FontAwesome5 name={icon} color="#087f82" size={15} />
      </View>
      <View style={styles.fieldContent}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 17,
    paddingTop: 19,
    paddingBottom: 7,
    borderRadius: 17,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#edf0f2',
    shadowColor: '#17324d',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 9,
    elevation: 3,
  },
  welcome: {
    color: '#20272b',
    fontSize: 20,
    fontWeight: '700',
  },
  intro: {
    color: '#7b8790',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 13,
  },
  fields: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e8edef',
  },
  field: {
    minHeight: 55,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e8edef',
  },
  lastField: {
    borderBottomWidth: 0,
  },
  icon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#e9f5f3',
  },
  fieldContent: {
    flex: 1,
  },
  label: {
    color: '#687780',
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },
  value: {
    color: '#26343b',
    fontSize: 12,
    lineHeight: 17,
  },
});

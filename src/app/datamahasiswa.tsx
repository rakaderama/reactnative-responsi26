import { StyleSheet, View } from 'react-native';
import StudentList from '../components/ui/StudentList';

export default function DataMahasiswaScreen() {
  return (
    <View style={styles.container}>
      <StudentList />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
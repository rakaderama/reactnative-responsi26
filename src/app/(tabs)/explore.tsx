import { StyleSheet, View } from 'react-native';
import StudentList from '../../components/ui/StudentList';

function ExploreScreen() {
  return (
    <View style={styles.screen}>
      <StudentList />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});

export default ExploreScreen;

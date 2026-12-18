import { FontAwesome5 } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

const topics = [
  'File-based routing',
  'Android, iOS, and web support',
  'Images',
  'Light and dark mode components',
  'Animations',
];

export function ExploreTopics() {
  return (
    <View>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.intro}>
        This app includes example code to help you get started.
      </Text>
      {topics.map(topic => (
        <View key={topic} style={styles.item}>
          <FontAwesome5 name="chevron-right" color="#858585" size={12} />
          <Text style={styles.itemText}>{topic}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: '#20272b',
    fontSize: 21,
    fontWeight: '500',
    marginBottom: 6,
  },
  intro: {
    color: '#20272b',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 7,
  },
  item: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  itemText: {
    color: '#20272b',
    fontSize: 11,
    fontWeight: '700',
  },
});

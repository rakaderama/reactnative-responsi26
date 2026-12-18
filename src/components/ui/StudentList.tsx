import { FontAwesome5 } from '@expo/vector-icons';
import { SectionList, StyleSheet, Text, View } from 'react-native';

const DATA = [
  {
    title: 'Asisten',
    data: ['Asbil', 'Budi', 'Charlie', 'David'],
  },
  {
    title: 'Mahasiswa Kelas A',
    data: ['Cindy', 'Dina', 'Evi', 'Fani', 'Gina', 'Hani', 'Ika', 'Jeni', 'Kiko'],
  },
  {
    title: 'Mahasiswa Kelas B',
    data: ['Dono', 'Kasino', 'Indro', 'Toto', 'Joko', 'Budi', 'Charlie', 'David', 'Eko'],
  },
];

function StudentList() {
  return (
    <SectionList
      style={styles.list}
      contentContainerStyle={styles.content}
      sections={DATA}
      keyExtractor={(item, index) => `${item}-${index}`}
      renderSectionHeader={({ section }) => (
        <Text style={styles.sectionHeader}>{section.title}</Text>
      )}
      renderItem={({ item }) => <StudentItem name={item} />}
      ItemSeparatorComponent={ItemSeparator}
      SectionSeparatorComponent={SectionSeparator}
      stickySectionHeadersEnabled={false}
    />
  );
}

function ItemSeparator() {
  return <View style={styles.separator} />;
}

function StudentItem({ name }: { name: string }) {
  return (
    <View style={styles.item}>
      <FontAwesome5
        name="user-graduate"
        size={16}
        color="#020606"
        style={styles.icon}
      />
      <Text style={styles.itemText}>{name}</Text>
    </View>
  );
}

function SectionSeparator() {
  return <View style={styles.sectionSeparator} />;
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
    backgroundColor: '#f5f6f7',
  },
  content: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 20,
  },
  sectionHeader: {
    minHeight: 32,
    paddingHorizontal: 2,
    paddingTop: 8,
    color: '#26343b',
    backgroundColor: '#f5f6f7',
    fontSize: 15,
    fontWeight: '600',
    includeFontPadding: false,
  },
  item: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#edb4ef',
    borderRadius: 8,
    backgroundColor: '#f5c5f6',
  },
  itemText: {
    color: '#111',
    fontSize: 15,
    includeFontPadding: false,
  },
  icon: {
    marginRight: 12,
  },
  separator: {
    height: 9,
  },
  sectionSeparator: {
    height: 8,
  },
});

export default StudentList;

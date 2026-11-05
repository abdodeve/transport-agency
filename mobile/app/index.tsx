import { StyleSheet, Text, View } from 'react-native';

import fr from '../src/i18n/fr';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{fr.placeholder.title}</Text>
      <Text>{fr.placeholder.subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 8 },
});

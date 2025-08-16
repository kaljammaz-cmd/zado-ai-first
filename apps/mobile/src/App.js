import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, StyleSheet } from 'react-native';

export default function App() {
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch('http://localhost:3000/health')
      .then(r => r.json())
      .then(setHealth)
      .catch(() => setHealth({ ok: false }));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>ZADO (demo)</Text>
      <Text style={styles.caption}>
        API health: {health ? JSON.stringify(health) : '…'}
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '600' },
  caption: { marginTop: 8, fontSize: 14 },
});

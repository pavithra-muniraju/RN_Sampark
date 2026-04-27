import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Wrench } from 'lucide-react-native';

const WrenchIcon = Wrench as any;

export default function ComingSoonPage() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <WrenchIcon size={64} color="#8C8C8C" style={{ marginBottom: 16 }} />
        <Text style={styles.title}>Module Under Construction</Text>
        <Text style={styles.subtitle}>
          This feature is currently being built and will be available in a future update.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { 
    backgroundColor: '#FFFFFF', 
    borderRadius: 10, 
    padding: 40, 
    alignItems: 'center',
    maxWidth: 500,
    width: '100%',
    shadowColor: '#000', 
    shadowOpacity: 0.05, 
    shadowRadius: 20, 
    elevation: 2 
  },
  title: { fontSize: 24, fontWeight: '700', color: '#1E1E1E', marginBottom: 8, fontFamily: 'Archivo' },
  subtitle: { fontSize: 16, color: '#545454', textAlign: 'center', lineHeight: 24, fontFamily: 'Archivo' }
});
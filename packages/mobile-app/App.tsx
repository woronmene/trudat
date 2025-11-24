import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>🚀 TruDat Mobile App</Text>
        <Text style={styles.subtitle}>Development Server Running Successfully!</Text>
        <Text style={styles.description}>
          The mobile app is now working and ready for development.
        </Text>
        <View style={styles.status}>
          <Text style={styles.statusText}>✅ Server: Running</Text>
          <Text style={styles.statusText}>✅ React Native: Working</Text>
          <Text style={styles.statusText}>✅ Web Support: Enabled</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#4A90E2',
    marginBottom: 20,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  status: {
    backgroundColor: '#2A2A2A',
    padding: 20,
    borderRadius: 10,
    width: '100%',
    maxWidth: 300,
  },
  statusText: {
    fontSize: 16,
    color: '#00FF00',
    marginBottom: 8,
    textAlign: 'center',
  },
});
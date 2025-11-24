import React from 'react';
import { View, StyleSheet } from 'react-native';
import QRScanner from '../components/scanner/QRScanner';

export default function ScannerScreen() {
  return (
    <View style={styles.container}>
      <QRScanner />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
}); 
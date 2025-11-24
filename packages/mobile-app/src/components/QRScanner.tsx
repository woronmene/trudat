import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

interface QRScannerProps {
  onScan: (data: string) => void;
  onClose: () => void;
}

export default function QRScanner({ onScan, onClose }: QRScannerProps) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>QR Scanner Component</Text>
      <TouchableOpacity onPress={onClose}>
        <Text>Close Scanner</Text>
      </TouchableOpacity>
    </View>
  );
}
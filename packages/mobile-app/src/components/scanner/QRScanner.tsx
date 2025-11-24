import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Platform, Linking } from 'react-native';
import { BarCodeScanner, BarCodeScannerResult } from 'expo-barcode-scanner';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
  PollDetail: { pollNumber: string };
  Scanner: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Scanner'>;

export default function QRScanner() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    const getBarCodeScannerPermissions = async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync();
      setHasPermission(status === 'granted');
    };

    getBarCodeScannerPermissions();
  }, []);

  const extractPollNumber = (data: string): string | null => {
    try {
      // Handle deep link format: trudat://poll/{pollNumber}
      if (data.startsWith('trudat://poll/')) {
        const pollNumber = data.replace('trudat://poll/', '');
        return pollNumber.split('?')[0]; // Remove query parameters
      }

      // Handle web URL format: https://domain.com/public-polls/{pollNumber}
      if (data.includes('/public-polls/')) {
        const url = new URL(data);
        const pathParts = url.pathname.split('/');
        const pollNumberIndex = pathParts.findIndex(part => part === 'public-polls') + 1;
        if (pollNumberIndex < pathParts.length) {
          return pathParts[pollNumberIndex];
        }
      }

      // Handle fallback URLs with query parameters
      if (data.includes('fallback=')) {
        const url = new URL(data);
        const fallbackUrl = url.searchParams.get('fallback');
        if (fallbackUrl && fallbackUrl.includes('/public-polls/')) {
          const fallbackUrlObj = new URL(fallbackUrl);
          const pathParts = fallbackUrlObj.pathname.split('/');
          const pollNumberIndex = pathParts.findIndex(part => part === 'public-polls') + 1;
          if (pollNumberIndex < pathParts.length) {
            return pathParts[pollNumberIndex];
          }
        }
      }

      return null;
    } catch (error) {
      console.error('Error extracting poll number:', error);
      return null;
    }
  };

  const handleBarCodeScanned = async ({ data }: BarCodeScannerResult) => {
    if (scanned || isProcessing) return;
    
    setScanned(true);
    setIsProcessing(true);
    
    try {
      console.log('Scanned QR code data:', data);
      
      // Extract poll number from various formats
      const pollNumber = extractPollNumber(data);
      
      if (pollNumber) {
        console.log('Extracted poll number:', pollNumber);
        
        // Navigate to poll detail screen
        navigation.navigate('PollDetail', { pollNumber });
      } else {
        // Check if it's a fallback URL for app store
        try {
          const url = new URL(data);
          const params = new URLSearchParams(url.search);
          const fallbackUrl = params.get('fallback');
          const androidUrl = params.get('android');
          
          if (fallbackUrl || androidUrl) {
            const storeUrl = Platform.OS === 'ios' ? fallbackUrl : androidUrl;
            if (storeUrl) {
              await Linking.openURL(storeUrl);
            }
          } else {
            Alert.alert(
              'Invalid QR Code',
              'This QR code is not a valid TruDat poll code. Please scan a TruDat poll QR code.',
              [{ text: 'OK', onPress: () => setScanned(false) }]
            );
          }
        } catch (urlError) {
          Alert.alert(
            'Invalid QR Code',
            'This QR code is not a valid TruDat poll code. Please scan a TruDat poll QR code.',
            [{ text: 'OK', onPress: () => setScanned(false) }]
          );
        }
      }
    } catch (error) {
      console.error('Error processing QR code:', error);
      Alert.alert(
        'Error',
        'Failed to process QR code. Please try again.',
        [{ text: 'OK', onPress: () => setScanned(false) }]
      );
    } finally {
      setIsProcessing(false);
    }
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <MaterialIcons name="camera-alt" size={64} color="#666" />
          <Text style={styles.text}>Requesting camera permission...</Text>
        </View>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <MaterialIcons name="camera-off" size={64} color="#666" />
          <Text style={styles.text}>No access to camera</Text>
          <Text style={styles.subText}>
            Camera permission is required to scan QR codes. Please enable it in your device settings.
          </Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.buttonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={StyleSheet.absoluteFillObject}>
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
          barCodeTypes={[BarCodeScanner.Constants.BarCodeType.qr]}
        />
      </View>
      
      <View style={styles.overlay}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="close" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerText}>Scan TruDat QR Code</Text>
        </View>

        <View style={styles.scanArea}>
          <View style={styles.scanFrame}>
            <View style={styles.corner} />
            <View style={[styles.corner, styles.cornerTopRight]} />
            <View style={[styles.corner, styles.cornerBottomLeft]} />
            <View style={[styles.corner, styles.cornerBottomRight]} />
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.instructions}>
            Position the TruDat poll QR code within the frame
          </Text>
          
          {isProcessing && (
            <View style={styles.processingContainer}>
              <Text style={styles.processingText}>Processing...</Text>
            </View>
          )}

          {scanned && !isProcessing && (
            <TouchableOpacity
              style={styles.scanAgainButton}
              onPress={() => setScanned(false)}
            >
              <Text style={styles.scanAgainText}>Tap to Scan Again</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 48,
  },
  closeButton: {
    padding: 8,
  },
  headerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 16,
  },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: 'white',
    borderRadius: 12,
  },
  instructions: {
    color: 'white',
    textAlign: 'center',
    padding: 16,
    fontSize: 16,
  },
  scanAgainButton: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    margin: 16,
  },
  scanAgainText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  text: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
    margin: 16,
  },
  button: {
    backgroundColor: '#4A90E2',
    padding: 16,
    borderRadius: 8,
    margin: 16,
  },
  buttonText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  subText: {
    color: 'white',
    textAlign: 'center',
    padding: 16,
    fontSize: 16,
  },
  processingContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  processingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  corner: {
    width: 12,
    height: 12,
    backgroundColor: 'white',
    position: 'absolute',
  },
  cornerTopRight: {
    top: 0,
    right: 0,
  },
  cornerBottomLeft: {
    bottom: 0,
    left: 0,
  },
  cornerBottomRight: {
    bottom: 0,
    right: 0,
  },
}); 
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, Share, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { captureRef } from 'react-native-view-shot';

interface QRCodeDisplayProps {
  visible: boolean;
  onClose: () => void;
  pollNumber: string;
  pollTitle: string;
}

export default function QRCodeDisplay({ visible, onClose, pollNumber, pollTitle }: QRCodeDisplayProps) {
  const qrCodeRef = React.useRef(null);

  // Create a deep link URL that will open the app with the poll
  const deepLinkUrl = `trudat://poll/${pollNumber}`;
  
  // Fallback URL for app store if app is not installed
  const appStoreUrl = 'https://apps.apple.com/app/trudat/id123456789'; // Replace with actual App Store ID
  const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.trudat.app'; // Replace with actual Play Store ID
  
  // Combined URL with fallback
  const qrCodeUrl = `${deepLinkUrl}?fallback=${encodeURIComponent(appStoreUrl)}&android=${encodeURIComponent(playStoreUrl)}`;

  const handleShare = async () => {
    try {
      if (!qrCodeRef.current) return;

      // Capture the QR code view as an image
      const uri = await captureRef(qrCodeRef, {
        format: 'png',
        quality: 1,
      });

      // Share the image
      await Share.share({
        message: `Join the discussion on "${pollTitle}"!\n\nScan this QR code with your mobile device to open this poll in the TruDat app and vote.`,
        url: uri,
      });
    } catch (error) {
      console.error('Error sharing QR code:', error);
    }
  };

  const handleDownload = async () => {
    try {
      if (!qrCodeRef.current) return;

      // Request permissions
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        console.error('Permission to access media library was denied');
        return;
      }

      // Capture the QR code view as an image
      const uri = await captureRef(qrCodeRef, {
        format: 'png',
        quality: 1,
      });

      // Save to media library
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('TruDat', asset, false);

      console.log('QR code saved to gallery');
    } catch (error) {
      console.error('Error saving QR code:', error);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>

          <Text style={styles.title}>Scan to Vote</Text>
          <Text style={styles.description}>
            Scan this QR code with your mobile device to open this poll in the TruDat app and vote.
          </Text>

          <View style={styles.qrContainer} ref={qrCodeRef}>
            <QRCode
              value={qrCodeUrl}
              size={200}
              backgroundColor="white"
              color="black"
            />
            <Text style={styles.pollTitle}>{pollTitle}</Text>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.button} onPress={handleShare}>
              <ShareIcon size={18} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Share</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.downloadButton]} onPress={handleDownload}>
              <Ionicons name="download" size={18} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.buttonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: colors.background.primary,
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    padding: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    color: '#9BB3BF',
    textAlign: 'center',
    marginBottom: 24,
  },
  qrContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  pollTitle: {
    marginTop: 16,
    fontSize: 14,
    color: '#000',
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  downloadButton: {
    backgroundColor: '#2A2A2A',
  },
  buttonIcon: {
    marginRight: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
}); 
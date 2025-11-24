import React, { useRef } from 'react';
import { View, Text, StyleSheet, Share, TouchableOpacity, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as FileSystem from 'expo-file-system';
import * as MediaLibrary from 'expo-media-library';
import { MaterialIcons } from '@expo/vector-icons';
import { captureRef } from 'react-native-view-shot';

interface PollQRCodeProps {
  pollNumber: string;
  pollTitle: string;
  pollDescription?: string;
}

export default function PollQRCode({ pollNumber, pollTitle, pollDescription }: PollQRCodeProps) {
  const qrCodeRef = useRef(null);

  // Create a deep link URL that will open the app with the poll
  const deepLinkUrl = `trudat://poll/${pollNumber}`;
  
  // Fallback URL for app store if app is not installed
  const appStoreUrl = 'https://apps.apple.com/app/trudat/id123456789'; // Replace with actual App Store ID
  const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.trudat.app'; // Replace with actual Play Store ID
  
  // Combined URL with fallback
  const qrCodeUrl = `${deepLinkUrl}?fallback=${encodeURIComponent(appStoreUrl)}&android=${encodeURIComponent(playStoreUrl)}`;

  const handleShare = async () => {
    try {
      // Capture the QR code view as an image
      const uri = await captureRef(qrCodeRef, {
        format: 'png',
        quality: 1,
      });

      // Create a share message
      const shareMessage = `Join the discussion on "${pollTitle}"!\n\n${pollDescription}\n\nScan this QR code with your mobile device to open this poll in the trudat app and cast your vote.`;

      // Share the image and message
      await Share.share({
        title: pollTitle,
        message: shareMessage,
        url: uri,
      });
    } catch (error) {
      console.error('Error sharing QR code:', error);
    }
  };

  const handleSaveToGallery = async () => {
    try {
      // Request permission to access media library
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

      // Save the image to the device's gallery
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('trudat', asset, false);

      console.log('QR code saved to gallery');
    } catch (error) {
      console.error('Error saving QR code to gallery:', error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.qrContainer} ref={qrCodeRef}>
        <View style={styles.qrCodeWrapper}>
          <QRCode
            value={qrCodeUrl}
            size={200}
            backgroundColor="white"
            color="black"
          />
        </View>
        <Text style={styles.pollTitle} numberOfLines={2}>
          {pollTitle}
        </Text>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleShare}>
          <MaterialIcons name="share" size={24} color="white" />
          <Text style={styles.buttonText}>Share QR Code</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSaveToGallery}>
          <MaterialIcons name="save-alt" size={24} color="white" />
          <Text style={styles.buttonText}>Save to Gallery</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  qrContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  qrCodeWrapper: {
    padding: 16,
    backgroundColor: 'white',
    borderRadius: 8,
  },
  pollTitle: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
    maxWidth: 200,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  saveButton: {
    backgroundColor: '#2A2A2A',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
}); 
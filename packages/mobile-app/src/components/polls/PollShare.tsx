import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Share, Platform, Linking } from 'react-native';

interface PollShareProps {
  pollNumber: string;
  pollTitle: string;
  pollDescription?: string;
}

export default function PollShare({ pollNumber, pollTitle, pollDescription }: PollShareProps) {
  const handleShare = async () => {
    try {
      // Create the deep link URL
      const deepLink = `trudat://poll/${pollNumber}`;
      
      // Create fallback URLs for app stores
      const appStoreUrl = 'https://apps.apple.com/app/trudat/id123456789'; // Replace with actual App Store ID
      const playStoreUrl = 'https://play.google.com/store/apps/details?id=com.trudat.app'; // Replace with actual Play Store ID
      
      // Create the share message
      const shareMessage = `Join the discussion on "${pollTitle}"!\n\n${pollDescription || ''}\n\n${deepLink}\n\nIf you don't have the app, you can download it here:\niOS: ${appStoreUrl}\nAndroid: ${playStoreUrl}`;

      // Use the native share sheet
      const result = await Share.share({
        message: shareMessage,
        title: pollTitle,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          console.log('Shared with activity type:', result.activityType);
        } else {
          // Shared
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  return (
    <TouchableOpacity
      style={styles.shareButton}
      onPress={handleShare}
    >
      <Text style={styles.shareText}>Share Poll</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4A90E2',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
  },
  shareText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
}); 
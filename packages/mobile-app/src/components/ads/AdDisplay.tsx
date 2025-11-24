import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Linking } from 'react-native';
import { Ad } from '@/types/ads';
import { recordAdImpression, recordAdClick } from '@/api/ads';

interface AdDisplayProps {
  ad: Ad;
  onClose?: () => void;
}

export function AdDisplay({ ad, onClose }: AdDisplayProps) {
  useEffect(() => {
    // Record impression when ad is displayed
    recordAdImpression(ad.id, 'view');
  }, [ad.id]);

  const handlePress = async () => {
    try {
      // Record click
      await recordAdClick(ad.id);
      
      // Open the target URL
      if (ad.targetUrl) {
        await Linking.openURL(ad.targetUrl);
      }
    } catch (error) {
      console.error('Error handling ad click:', error);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.content}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        {ad.imageUrl && (
          <Image
            source={{ uri: ad.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        )}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{ad.title}</Text>
          {ad.targetUrl && (
            <Text style={styles.link}>Learn More</Text>
          )}
        </View>
      </TouchableOpacity>
      {onClose && (
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
        >
          <Text style={styles.closeButtonText}>×</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 8,
    margin: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  content: {
    flex: 1,
  },
  image: {
    width: '100%',
    height: 200,
  },
  textContainer: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  link: {
    fontSize: 14,
    color: '#0066cc',
    textDecorationLine: 'underline',
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
}); 
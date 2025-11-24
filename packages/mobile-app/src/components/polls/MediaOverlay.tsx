import React from 'react';
import { Modal, View, TouchableOpacity, Dimensions, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/contexts/MobileThemeContext';

interface MediaOverlayProps {
  visible: boolean;
  onClose: () => void;
  type: 'image' | 'video';
  url: string;
}

export function MediaOverlay({ visible, onClose, type, url }: MediaOverlayProps) {
  const { width, height } = Dimensions.get('window');
  const { colors } = useTheme();
  
  const getVideoUrl = (url: string) => {
    // Convert YouTube watch URL to embed URL
    const videoId = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/)?.[1];
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
    return url;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity 
        style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.9)' }]}
        activeOpacity={1}
        onPress={onClose}
      >
        <View 
          style={[
            styles.container, 
            { 
              backgroundColor: colors.background,
              width: width - 32,
              maxWidth: 800
            }
          ]}
        >
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
          
          {type === 'image' ? (
            <Image
              source={{ uri: url }}
              style={styles.image}
              contentFit="contain"
              transition={200}
            />
          ) : (
            <WebView
              source={{ uri: getVideoUrl(url) }}
              style={styles.video}
              allowsFullscreenVideo
              javaScriptEnabled
              domStorageEnabled
            />
          )}
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  container: {
    borderRadius: 8,
    padding: 16,
    position: 'relative',
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
    padding: 8,
  },
  image: {
    width: '100%',
    height: 400,
    borderRadius: 8,
  },
  video: {
    width: '100%',
    height: 225, // 16:9 aspect ratio
    borderRadius: 8,
  },
}); 
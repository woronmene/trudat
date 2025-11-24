import React from 'react';
import { 
  View, 
  Modal, 
  StyleSheet, 
  TouchableOpacity, 
  Image, 
  Dimensions,
  Platform
} from 'react-native';
import { WebView } from 'react-native-webview';
import { X } from 'lucide-react-native';
import { getVideoEmbedUrl, getVideoPlatform } from '@/lib/video-utils';

interface MediaViewerProps {
  visible: boolean;
  onClose: () => void;
  mediaUrl: string;
  mediaType: 'image' | 'video';
}

const MediaViewer: React.FC<MediaViewerProps> = ({ visible, onClose, mediaUrl, mediaType }) => {
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;

  const getVideoUrl = (url: string) => {
    return getVideoEmbedUrl(url);
  };

  const getVideoPlayerStyle = (platform: string) => {
    switch (platform) {
      case 'youtube':
        return { aspectRatio: 16 / 9 };
      case 'vimeo':
        return { aspectRatio: 16 / 9 };
      case 'dailymotion':
        return { aspectRatio: 16 / 9 };
      default:
        return { aspectRatio: 16 / 9 };
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <TouchableOpacity 
          style={styles.closeButton}
          onPress={onClose}
        >
          <X fill="white" size={24} />
        </TouchableOpacity>

        <View style={styles.mediaContainer}>
          {mediaType === 'image' ? (
            <Image
              source={{ uri: mediaUrl }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <WebView
              source={{ uri: getVideoUrl(mediaUrl) }}
              style={[styles.video, getVideoPlayerStyle(getVideoPlatform(mediaUrl))]}
              allowsFullscreenVideo
              javaScriptEnabled
              domStorageEnabled
              mediaPlaybackRequiresUserAction={false}
              allowsInlineMediaPlayback={true}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 1,
    padding: 8,
  },
  mediaContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  video: {
    width: '100%',
    height: undefined,
  },
});

export default MediaViewer; 
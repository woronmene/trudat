import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MediaViewerProps } from '@/types/media';

export default function MediaViewer({ visible, imageUrl, videoUrl, mediaType, onClose }: MediaViewerProps) {
  if (!visible) return null;

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Media Viewer Component</Text>
      {imageUrl && <Text>Image: {imageUrl}</Text>}
      {videoUrl && <Text>Video: {videoUrl}</Text>}
      <TouchableOpacity onPress={onClose}>
        <Text>Close</Text>
      </TouchableOpacity>
    </View>
  );
}
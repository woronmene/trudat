export interface MediaViewerProps {
  visible: boolean;
  imageUrl?: string;
  videoUrl?: string;
  mediaType?: 'image' | 'video';
  onClose: () => void;
}

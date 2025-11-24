export interface VideoInfo {
  platform: 'youtube' | 'vimeo' | 'dailymotion' | 'other';
  embedUrl: string;
  isValid: boolean;
}

export function parseVideoUrl(url: string): VideoInfo {
  if (!url) {
    return { platform: 'other', embedUrl: '', isValid: true };
  }

  // YouTube
  const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const youtubeMatch = url.match(youtubeRegex);
  if (youtubeMatch) {
    return {
      platform: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${youtubeMatch[4]}`,
      isValid: true
    };
  }

  // Vimeo
  const vimeoRegex = /^(https?:\/\/)?(www\.)?(vimeo\.com\/)(\d+)/;
  const vimeoMatch = url.match(vimeoRegex);
  if (vimeoMatch) {
    return {
      platform: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[4]}`,
      isValid: true
    };
  }

  // Dailymotion
  const dailymotionRegex = /^(https?:\/\/)?(www\.)?(dailymotion\.com\/video\/)([a-zA-Z0-9]+)/;
  const dailymotionMatch = url.match(dailymotionRegex);
  if (dailymotionMatch) {
    return {
      platform: 'dailymotion',
      embedUrl: `https://www.dailymotion.com/embed/video/${dailymotionMatch[4]}`,
      isValid: true
    };
  }

  // Generic URL validation
  try {
    new URL(url);
    return {
      platform: 'other',
      embedUrl: url,
      isValid: true
    };
  } catch {
    return {
      platform: 'other',
      embedUrl: url,
      isValid: false
    };
  }
}

export function validateVideoUrl(url: string, youtubeOnly: boolean): boolean {
  if (!url) return true;
  
  if (youtubeOnly) {
    const youtubeRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})(\?.*)?$/;
    return youtubeRegex.test(url);
  }

  const videoInfo = parseVideoUrl(url);
  return videoInfo.isValid;
}

export function getVideoEmbedUrl(url: string): string {
  const videoInfo = parseVideoUrl(url);
  return videoInfo.embedUrl;
}

export function getVideoPlatform(url: string): string {
  const videoInfo = parseVideoUrl(url);
  return videoInfo.platform;
} 
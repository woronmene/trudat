// Map Tile Caching Service
// Reduces API calls by caching map tiles locally

interface CachedTile {
  data: string; // Base64 encoded tile data
  timestamp: number;
  expiresAt: number;
}

class MapTileCache {
  private static readonly CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours
  private static readonly MAX_CACHE_SIZE = 1000; // Maximum cached tiles

  static async getCachedTile(url: string): Promise<string | null> {
    try {
      const cacheKey = this.generateCacheKey(url);
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        const tileData: CachedTile = JSON.parse(cached);
        
        if (Date.now() < tileData.expiresAt) {
          return tileData.data;
        } else {
          localStorage.removeItem(cacheKey);
        }
      }
      
      return null;
    } catch (error) {
      console.warn('Tile cache read error:', error);
      return null;
    }
  }

  static async cacheTile(url: string, data: string): Promise<void> {
    try {
      const cacheKey = this.generateCacheKey(url);
      const tileData: CachedTile = {
        data,
        timestamp: Date.now(),
        expiresAt: Date.now() + this.CACHE_DURATION
      };

      localStorage.setItem(cacheKey, JSON.stringify(tileData));
      this.cleanupCache();
    } catch (error) {
      console.warn('Tile cache write error:', error);
    }
  }

  private static generateCacheKey(url: string): string {
    return `map_tile_${btoa(url).replace(/[^a-zA-Z0-9]/g, '')}`;
  }

  private static cleanupCache(): void {
    try {
      const keys = Object.keys(localStorage);
      const tileKeys = keys.filter(key => key.startsWith('map_tile_'));
      
      if (tileKeys.length > this.MAX_CACHE_SIZE) {
        // Remove oldest tiles
        const tilesToRemove = tileKeys
          .map(key => ({ key, data: localStorage.getItem(key) }))
          .filter(item => item.data)
          .map(item => ({ 
            key: item.key, 
            timestamp: JSON.parse(item.data!).timestamp 
          }))
          .sort((a, b) => a.timestamp - b.timestamp)
          .slice(0, tileKeys.length - this.MAX_CACHE_SIZE);

        tilesToRemove.forEach(tile => {
          localStorage.removeItem(tile.key);
        });
      }
    } catch (error) {
      console.warn('Cache cleanup error:', error);
    }
  }

  static clearCache(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.filter(key => key.startsWith('map_tile_'))
        .forEach(key => localStorage.removeItem(key));
    } catch (error) {
      console.warn('Cache clear error:', error);
    }
  }
}

export default MapTileCache;

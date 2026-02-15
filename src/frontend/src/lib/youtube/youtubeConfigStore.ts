export interface YouTubeConfig {
  apiKey: string;
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

const STORAGE_KEY = 'hg3_youtube_config';

export function getYouTubeConfig(): YouTubeConfig {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load YouTube config:', error);
  }

  return {
    apiKey: '',
    clientId: '',
    clientSecret: '',
    redirectUri: '',
  };
}

export function saveYouTubeConfig(config: YouTubeConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save YouTube config:', error);
    throw new Error('Failed to save configuration');
  }
}

export function clearYouTubeConfig(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear YouTube config:', error);
  }
}

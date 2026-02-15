import { getYouTubeConfig } from './youtubeConfigStore';

const TOKENS_STORAGE_KEY = 'hg3_youtube_tokens';

export interface YouTubeTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

export function initiateOAuth(releaseId?: string): void {
  const config = getYouTubeConfig();

  if (!config.clientId || !config.redirectUri) {
    throw new Error('YouTube OAuth not configured');
  }

  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/youtube.upload',
    access_type: 'offline',
    prompt: 'consent',
    state: releaseId || '',
  });

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  window.location.href = authUrl;
}

export async function exchangeCodeForTokens(code: string): Promise<void> {
  const config = getYouTubeConfig();

  if (!config.clientId || !config.clientSecret || !config.redirectUri) {
    throw new Error('YouTube OAuth not configured');
  }

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error_description || 'Failed to exchange code for tokens');
  }

  const data = await response.json();
  const tokens: YouTubeTokens = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  };

  storeTokens(tokens);
}

export function storeTokens(tokens: YouTubeTokens): void {
  try {
    localStorage.setItem(TOKENS_STORAGE_KEY, JSON.stringify(tokens));
  } catch (error) {
    console.error('Failed to store tokens:', error);
    throw new Error('Failed to store authentication tokens');
  }
}

export function getStoredTokens(): YouTubeTokens | null {
  try {
    const stored = localStorage.getItem(TOKENS_STORAGE_KEY);
    if (!stored) return null;

    const tokens: YouTubeTokens = JSON.parse(stored);
    if (tokens.expiresAt < Date.now()) {
      clearTokens();
      return null;
    }

    return tokens;
  } catch (error) {
    console.error('Failed to get stored tokens:', error);
    return null;
  }
}

export function clearTokens(): void {
  try {
    localStorage.removeItem(TOKENS_STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear tokens:', error);
  }
}

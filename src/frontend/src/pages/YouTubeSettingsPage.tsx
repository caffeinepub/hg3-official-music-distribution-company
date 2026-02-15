import { useState, useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Save, Youtube, Info } from 'lucide-react';
import { toast } from 'sonner';
import { getYouTubeConfig, saveYouTubeConfig, type YouTubeConfig } from '../lib/youtube/youtubeConfigStore';

export default function YouTubeSettingsPage() {
  const navigate = useNavigate();
  const [config, setConfig] = useState<YouTubeConfig>({
    apiKey: '',
    clientId: '',
    clientSecret: '',
    redirectUri: '',
  });

  useEffect(() => {
    const savedConfig = getYouTubeConfig();
    setConfig(savedConfig);
  }, []);

  const handleSave = () => {
    if (!config.clientId || !config.clientSecret || !config.redirectUri) {
      toast.error('Please fill in all required fields');
      return;
    }

    saveYouTubeConfig(config);
    toast.success('YouTube settings saved successfully');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/dashboard' })}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">YouTube Settings</h1>
          <p className="text-muted-foreground mt-1">Configure your YouTube API credentials</p>
        </div>
      </div>

      <Alert>
        <Info className="w-4 h-4" />
        <AlertDescription>
          You need to create a project in the{' '}
          <a
            href="https://console.cloud.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            Google Cloud Console
          </a>{' '}
          and enable the YouTube Data API v3 to get these credentials.
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Youtube className="w-5 h-5" />
            API Credentials
          </CardTitle>
          <CardDescription>
            Enter your YouTube Data API credentials for OAuth 2.0 authentication
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="apiKey">API Key (Optional)</Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="Enter your YouTube API key"
              value={config.apiKey}
              onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              Used for public data access (optional for uploads)
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientId">
              OAuth Client ID <span className="text-destructive">*</span>
            </Label>
            <Input
              id="clientId"
              placeholder="Enter your OAuth 2.0 Client ID"
              value={config.clientId}
              onChange={(e) => setConfig({ ...config, clientId: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="clientSecret">
              OAuth Client Secret <span className="text-destructive">*</span>
            </Label>
            <Input
              id="clientSecret"
              type="password"
              placeholder="Enter your OAuth 2.0 Client Secret"
              value={config.clientSecret}
              onChange={(e) => setConfig({ ...config, clientSecret: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="redirectUri">
              Redirect URI <span className="text-destructive">*</span>
            </Label>
            <Input
              id="redirectUri"
              placeholder="e.g., https://yourdomain.com/oauth/youtube/callback"
              value={config.redirectUri}
              onChange={(e) => setConfig({ ...config, redirectUri: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              This must match the redirect URI configured in your Google Cloud Console
            </p>
          </div>

          <Button onClick={handleSave} className="w-full">
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

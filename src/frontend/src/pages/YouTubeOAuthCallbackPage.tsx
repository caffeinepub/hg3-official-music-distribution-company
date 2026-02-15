import { useEffect, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { exchangeCodeForTokens } from '../lib/youtube/oauth';

export default function YouTubeOAuthCallbackPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: '/oauth/youtube/callback' });
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      const params = new URLSearchParams(window.location.search);
      const code = params.get('code');
      const state = params.get('state');
      const errorParam = params.get('error');

      if (errorParam) {
        throw new Error(`Authorization failed: ${errorParam}`);
      }

      if (!code) {
        throw new Error('No authorization code received');
      }

      await exchangeCodeForTokens(code);
      setStatus('success');

      setTimeout(() => {
        if (state) {
          navigate({ to: '/releases/$releaseId', params: { releaseId: state } });
        } else {
          navigate({ to: '/dashboard' });
        }
      }, 2000);
    } catch (err: any) {
      console.error('OAuth callback error:', err);
      setError(err.message || 'Failed to complete authorization');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="max-w-md w-full">
        <CardHeader>
          <CardTitle>YouTube Authorization</CardTitle>
          <CardDescription>
            {status === 'processing' && 'Processing your authorization...'}
            {status === 'success' && 'Authorization successful!'}
            {status === 'error' && 'Authorization failed'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === 'processing' && (
            <div className="flex flex-col items-center gap-4 py-8">
              <Loader2 className="w-12 h-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Please wait...</p>
            </div>
          )}

          {status === 'success' && (
            <Alert>
              <CheckCircle2 className="w-4 h-4" />
              <AlertDescription>
                Successfully connected to YouTube! Redirecting...
              </AlertDescription>
            </Alert>
          )}

          {status === 'error' && (
            <>
              <Alert variant="destructive">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
              <Button onClick={() => navigate({ to: '/dashboard' })} className="w-full">
                Return to Dashboard
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

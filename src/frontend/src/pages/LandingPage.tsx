import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Music, Upload, Video, Youtube } from 'lucide-react';
import { useEffect } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/dashboard' });
    }
  }, [identity, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-accent/5 to-background">
      <header className="border-b border-border/40 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/assets/generated/hg3-logo.dim_512x512.png" alt="HG3" className="h-10 w-10" />
            <span className="text-2xl font-bold tracking-tight">HG3</span>
          </div>
          <Button
            onClick={handleLogin}
            disabled={loginStatus === 'logging-in'}
            size="lg"
            className="font-semibold"
          >
            {loginStatus === 'logging-in' ? 'Connecting...' : 'Sign In'}
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Official Music Distribution
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Upload your music, create professional videos, and distribute to YouTube—all in one place.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <div className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Upload className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Upload Your Music</h3>
              <p className="text-sm text-muted-foreground">
                Add your audio tracks and artwork with simple drag-and-drop uploads.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Video className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Create Videos</h3>
              <p className="text-sm text-muted-foreground">
                Automatically convert your audio and artwork into professional videos.
              </p>
            </div>

            <div className="p-6 rounded-xl border border-border/50 bg-card/50 backdrop-blur-sm space-y-3">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Youtube className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Distribute to YouTube</h3>
              <p className="text-sm text-muted-foreground">
                Upload directly to YouTube with OAuth integration and track your releases.
              </p>
            </div>
          </div>

          <div className="pt-8">
            <Button onClick={handleLogin} size="lg" className="text-lg px-8 py-6 font-semibold">
              <Music className="w-5 h-5 mr-2" />
              Get Started
            </Button>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/40 mt-20">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} HG3 Official Music Distribution Company. Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                window.location.hostname
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}

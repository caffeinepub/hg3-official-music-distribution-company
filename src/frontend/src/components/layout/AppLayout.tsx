import { Outlet, useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Music, Settings, LogOut, User, Home } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import ProfileSetupDialog from '../auth/ProfileSetupDialog';
import AuthGate from '../auth/AuthGate';

export default function AppLayout() {
  const navigate = useNavigate();
  const { identity, clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/' });
  };

  return (
    <AuthGate>
      <div className="min-h-screen flex flex-col bg-background">
        <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50 bg-background/95">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <button
                onClick={() => navigate({ to: '/dashboard' })}
                className="flex items-center gap-3 hover:opacity-80 transition-opacity"
              >
                <img src="/assets/generated/hg3-logo.dim_512x512.png" alt="HG3" className="h-10 w-10" />
                <span className="text-2xl font-bold tracking-tight">HG3</span>
              </button>
              <nav className="hidden md:flex items-center gap-1">
                <Button
                  variant="ghost"
                  onClick={() => navigate({ to: '/dashboard' })}
                  className="font-medium"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate({ to: '/releases/create' })}
                  className="font-medium"
                >
                  <Music className="w-4 h-4 mr-2" />
                  New Release
                </Button>
              </nav>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" className="rounded-full">
                  <User className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => navigate({ to: '/settings/youtube' })}>
                  <Settings className="w-4 h-4 mr-2" />
                  YouTube Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 container mx-auto px-4 py-8">
          <Outlet />
        </main>

        <footer className="border-t border-border/40 mt-auto">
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

        <ProfileSetupDialog />
      </div>
    </AuthGate>
  );
}

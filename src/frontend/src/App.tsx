import { createRouter, RouterProvider, createRoute, createRootRoute, Outlet } from '@tanstack/react-router';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppLayout from './components/layout/AppLayout';
import DashboardPage from './pages/DashboardPage';
import CreateReleasePage from './pages/CreateReleasePage';
import ReleaseDetailPage from './pages/ReleaseDetailPage';
import YouTubeSettingsPage from './pages/YouTubeSettingsPage';
import YouTubeOAuthCallbackPage from './pages/YouTubeOAuthCallbackPage';
import LandingPage from './pages/LandingPage';

const rootRoute = createRootRoute({
  component: () => (
    <>
      <Outlet />
      <Toaster />
    </>
  ),
});

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingPage,
});

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'layout',
  component: AppLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/dashboard',
  component: DashboardPage,
});

const createReleaseRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/releases/create',
  component: CreateReleasePage,
});

const releaseDetailRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/releases/$releaseId',
  component: ReleaseDetailPage,
});

const youtubeSettingsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: '/settings/youtube',
  component: YouTubeSettingsPage,
});

const youtubeCallbackRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/oauth/youtube/callback',
  component: YouTubeOAuthCallbackPage,
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  layoutRoute.addChildren([
    dashboardRoute,
    createReleaseRoute,
    releaseDetailRoute,
    youtubeSettingsRoute,
  ]),
  youtubeCallbackRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

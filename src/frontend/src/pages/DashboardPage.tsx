import { useGetAllReleases, useDeleteRelease } from '../hooks/useQueries';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Music, Plus, Trash2, Eye, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import YouTubeStatusBadge from '../components/releases/YouTubeStatusBadge';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data: releases, isLoading } = useGetAllReleases();
  const deleteRelease = useDeleteRelease();

  const handleDelete = async (releaseId: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      await deleteRelease.mutateAsync(releaseId);
      toast.success('Release deleted successfully');
    } catch (error) {
      toast.error('Failed to delete release');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight">Your Releases</h1>
          <p className="text-muted-foreground mt-2">Manage and distribute your music</p>
        </div>
        <Button onClick={() => navigate({ to: '/releases/create' })} size="lg">
          <Plus className="w-5 h-5 mr-2" />
          New Release
        </Button>
      </div>

      {!releases || releases.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
              <Music className="w-8 h-8 text-muted-foreground" />
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-semibold">No releases yet</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Create your first release to start distributing your music to YouTube and other platforms.
              </p>
            </div>
            <Button onClick={() => navigate({ to: '/releases/create' })}>
              <Plus className="w-4 h-4 mr-2" />
              Create Release
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {releases.map((release) => (
            <Card key={release.id} className="overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-square bg-muted relative">
                {release.artwork ? (
                  <img
                    src={release.artwork.getDirectURL()}
                    alt={release.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music className="w-16 h-16 text-muted-foreground" />
                  </div>
                )}
              </div>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="truncate">{release.title}</CardTitle>
                    <CardDescription className="truncate">{release.artist}</CardDescription>
                  </div>
                  <YouTubeStatusBadge status={release.youtubeStatus} compact />
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Music className="w-4 h-4" />
                  <span>{release.audioFiles.length} audio file(s)</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => navigate({ to: '/releases/$releaseId', params: { releaseId: release.id } })}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(release.id, release.title)}
                    disabled={deleteRelease.isPending}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

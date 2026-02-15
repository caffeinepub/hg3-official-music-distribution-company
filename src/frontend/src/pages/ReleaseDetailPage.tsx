import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetRelease } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, Loader2, Music } from 'lucide-react';
import ArtworkUploader from '../components/releases/ArtworkUploader';
import AudioUploader from '../components/releases/AudioUploader';
import ConvertToVideoPanel from '../components/releases/ConvertToVideoPanel';
import YouTubeUploadPanel from '../components/releases/YouTubeUploadPanel';
import ManualDistributionLinks from '../components/releases/ManualDistributionLinks';
import YouTubeStatusBadge from '../components/releases/YouTubeStatusBadge';

export default function ReleaseDetailPage() {
  const { releaseId } = useParams({ from: '/layout/releases/$releaseId' });
  const navigate = useNavigate();
  const { data: release, isLoading } = useGetRelease(releaseId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!release) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Release not found</p>
        <Button onClick={() => navigate({ to: '/dashboard' })} className="mt-4">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate({ to: '/dashboard' })}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{release.title}</h1>
              <p className="text-muted-foreground mt-1">{release.artist}</p>
            </div>
            <YouTubeStatusBadge status={release.youtubeStatus} />
          </div>
          {release.description && (
            <p className="text-sm text-muted-foreground mt-4 max-w-2xl">{release.description}</p>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Artwork</CardTitle>
              <CardDescription>Upload your release cover art</CardDescription>
            </CardHeader>
            <CardContent>
              {release.artwork ? (
                <div className="space-y-4">
                  <img
                    src={release.artwork.getDirectURL()}
                    alt={release.title}
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <ArtworkUploader releaseId={release.id} />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                    <Music className="w-16 h-16 text-muted-foreground" />
                  </div>
                  <ArtworkUploader releaseId={release.id} />
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Audio Files</CardTitle>
              <CardDescription>Upload your audio tracks</CardDescription>
            </CardHeader>
            <CardContent>
              <AudioUploader releaseId={release.id} audioFiles={release.audioFiles} />
            </CardContent>
          </Card>

          <Tabs defaultValue="convert" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="convert">Convert to Video</TabsTrigger>
              <TabsTrigger value="youtube">YouTube Upload</TabsTrigger>
              <TabsTrigger value="manual">Manual Distribution</TabsTrigger>
            </TabsList>
            <TabsContent value="convert" className="mt-6">
              <ConvertToVideoPanel release={release} />
            </TabsContent>
            <TabsContent value="youtube" className="mt-6">
              <YouTubeUploadPanel release={release} />
            </TabsContent>
            <TabsContent value="manual" className="mt-6">
              <ManualDistributionLinks />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

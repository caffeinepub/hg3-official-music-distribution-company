import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Youtube, Loader2, AlertCircle, ExternalLink, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from '@tanstack/react-router';
import type { Release } from '../../backend';
import { getVideo } from '../../lib/videoStore/indexedDbVideoStore';
import { getYouTubeConfig } from '../../lib/youtube/youtubeConfigStore';
import { initiateOAuth, getStoredTokens } from '../../lib/youtube/oauth';
import { uploadToYouTube } from '../../lib/youtube/upload';
import { useUpdateYouTubeStatus } from '../../hooks/useQueries';

interface YouTubeUploadPanelProps {
  release: Release;
}

export default function YouTubeUploadPanel({ release }: YouTubeUploadPanelProps) {
  const navigate = useNavigate();
  const [hasVideo, setHasVideo] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isConnected, setIsConnected] = useState(false);
  const updateStatus = useUpdateYouTubeStatus();

  useEffect(() => {
    checkVideoExists();
    checkConnection();
  }, [release.id]);

  const checkVideoExists = async () => {
    try {
      const video = await getVideo(release.id);
      setHasVideo(!!video);
    } catch (error) {
      setHasVideo(false);
    }
  };

  const checkConnection = () => {
    const tokens = getStoredTokens();
    setIsConnected(!!tokens);
  };

  const handleConnect = () => {
    const config = getYouTubeConfig();
    if (!config.clientId || !config.clientSecret || !config.redirectUri) {
      toast.error('Please configure YouTube settings first');
      navigate({ to: '/settings/youtube' });
      return;
    }

    initiateOAuth(release.id);
  };

  const handleUpload = async () => {
    if (!hasVideo) {
      toast.error('Please generate a video first');
      return;
    }

    const tokens = getStoredTokens();
    if (!tokens) {
      toast.error('Please connect to YouTube first');
      return;
    }

    const videoData = await getVideo(release.id);
    if (!videoData) {
      toast.error('Video not found');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      await updateStatus.mutateAsync({
        releaseId: release.id,
        status: { __kind__: 'uploadInProgress', uploadInProgress: null },
      });

      const result = await uploadToYouTube(
        videoData.blob,
        {
          title: release.title,
          description: release.description || `${release.title} by ${release.artist}`,
          tags: [release.artist, 'music'],
        },
        (progress) => {
          setUploadProgress(progress);
        }
      );

      await updateStatus.mutateAsync({
        releaseId: release.id,
        status: {
          __kind__: 'uploaded',
          uploaded: {
            videoId: result.videoId,
            url: result.url,
          },
        },
      });

      toast.success('Video uploaded to YouTube successfully!');
    } catch (error: any) {
      console.error('Upload error:', error);
      toast.error(error.message || 'Failed to upload to YouTube');
      await updateStatus.mutateAsync({
        releaseId: release.id,
        status: { __kind__: 'connected', connected: null },
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const isUploaded = release.youtubeStatus.__kind__ === 'uploaded';
  const isUploadInProgress = release.youtubeStatus.__kind__ === 'uploadInProgress';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Youtube className="w-5 h-5" />
          YouTube Upload
        </CardTitle>
        <CardDescription>Upload your video to YouTube</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!hasVideo && (
          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              Please convert your audio and artwork to video first before uploading to YouTube.
            </AlertDescription>
          </Alert>
        )}

        {isUploaded && release.youtubeStatus.__kind__ === 'uploaded' && (
          <Alert>
            <Youtube className="w-4 h-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>Video uploaded successfully!</span>
              <Button variant="outline" size="sm" asChild>
                <a
                  href={release.youtubeStatus.uploaded.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View on YouTube
                </a>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          {!isConnected ? (
            <div className="space-y-3">
              <Alert>
                <Settings className="w-4 h-4" />
                <AlertDescription>
                  Connect your YouTube account to upload videos
                </AlertDescription>
              </Alert>
              <Button onClick={handleConnect} className="w-full">
                <Youtube className="w-4 h-4 mr-2" />
                Connect YouTube Account
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              <Button
                onClick={handleUpload}
                disabled={!hasVideo || isUploading || isUploadInProgress || isUploaded}
                className="w-full"
              >
                {isUploading || isUploadInProgress ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Uploading... {Math.round(uploadProgress)}%
                  </>
                ) : isUploaded ? (
                  'Already Uploaded'
                ) : (
                  <>
                    <Youtube className="w-4 h-4 mr-2" />
                    Upload to YouTube
                  </>
                )}
              </Button>
              {(isUploading || isUploadInProgress) && <Progress value={uploadProgress} className="h-2" />}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

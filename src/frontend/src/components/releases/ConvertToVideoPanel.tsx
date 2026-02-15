import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Video, Loader2, Play, AlertCircle, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Release } from '../../backend';
import { convertToVideo } from '../../lib/ffmpeg/ffmpegClient';
import { getVideo, saveVideo, deleteVideo } from '../../lib/videoStore/indexedDbVideoStore';

interface ConvertToVideoPanelProps {
  release: Release;
}

export default function ConvertToVideoPanel({ release }: ConvertToVideoPanelProps) {
  const [isConverting, setIsConverting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    loadExistingVideo();
  }, [release.id]);

  const loadExistingVideo = async () => {
    try {
      const existingVideo = await getVideo(release.id);
      if (existingVideo) {
        const url = URL.createObjectURL(existingVideo.blob);
        setVideoUrl(url);
      }
    } catch (error) {
      console.error('Failed to load existing video:', error);
    }
  };

  const handleConvert = async () => {
    if (!release.artwork) {
      toast.error('Please upload artwork first');
      return;
    }

    if (release.audioFiles.length === 0) {
      toast.error('Please upload at least one audio file');
      return;
    }

    setIsConverting(true);
    setError(null);
    setProgress(0);

    try {
      const artworkBytes = await release.artwork.getBytes();
      const audioBytes = await release.audioFiles[0].getBytes();

      const videoBlob = await convertToVideo(
        artworkBytes,
        audioBytes,
        (progressPercent) => {
          setProgress(progressPercent);
        }
      );

      await saveVideo(release.id, videoBlob);
      const url = URL.createObjectURL(videoBlob);
      setVideoUrl(url);
      toast.success('Video created successfully!');
    } catch (err: any) {
      console.error('Conversion error:', err);
      setError(err.message || 'Failed to convert to video');
      toast.error('Failed to convert to video');
    } finally {
      setIsConverting(false);
      setProgress(0);
    }
  };

  const handleDeleteVideo = async () => {
    if (!confirm('Are you sure you want to delete the generated video?')) return;

    try {
      await deleteVideo(release.id);
      if (videoUrl) {
        URL.revokeObjectURL(videoUrl);
      }
      setVideoUrl(null);
      toast.success('Video deleted');
    } catch (error) {
      toast.error('Failed to delete video');
    }
  };

  const canConvert = release.artwork && release.audioFiles.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Video className="w-5 h-5" />
          Video Conversion
        </CardTitle>
        <CardDescription>
          Convert your audio and artwork into a video file for YouTube upload
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!canConvert && (
          <Alert>
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>
              Please upload both artwork and at least one audio file before converting to video.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="w-4 h-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {videoUrl && (
          <div className="space-y-3">
            <Alert>
              <CheckCircle2 className="w-4 h-4" />
              <AlertDescription>Video generated successfully! You can now upload to YouTube.</AlertDescription>
            </Alert>
            <video controls src={videoUrl} className="w-full rounded-lg border" />
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleConvert} disabled={isConverting || !canConvert}>
                Regenerate Video
              </Button>
              <Button variant="outline" onClick={handleDeleteVideo}>
                Delete Video
              </Button>
            </div>
          </div>
        )}

        {!videoUrl && (
          <Button onClick={handleConvert} disabled={isConverting || !canConvert} className="w-full">
            {isConverting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Converting... {Math.round(progress)}%
              </>
            ) : (
              <>
                <Play className="w-4 h-4 mr-2" />
                Convert to Video
              </>
            )}
          </Button>
        )}

        {isConverting && <Progress value={progress} className="h-2" />}
      </CardContent>
    </Card>
  );
}

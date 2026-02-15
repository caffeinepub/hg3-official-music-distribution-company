import { useRef } from 'react';
import { useUploadAudio } from '../../hooks/useReleaseMedia';
import { Button } from '@/components/ui/button';
import { Music, Upload, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ExternalBlob } from '../../backend';

interface AudioUploaderProps {
  releaseId: string;
  audioFiles: ExternalBlob[];
}

export default function AudioUploader({ releaseId, audioFiles }: AudioUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const uploadAudio = useUploadAudio(releaseId);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp3|wav|ogg|aac|flac)$/i)) {
      toast.error('Please select a valid audio file (MP3, WAV, OGG, AAC, or FLAC)');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error('Audio file must be less than 100MB');
      return;
    }

    try {
      await uploadAudio.mutateAsync(file);
      toast.success('Audio file uploaded successfully');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      toast.error('Failed to upload audio file');
    }
  };

  return (
    <div className="space-y-4">
      {audioFiles.length > 0 && (
        <div className="space-y-2">
          {audioFiles.map((audio, index) => (
            <div key={index} className="flex items-center gap-3 p-3 rounded-lg border bg-muted/50">
              <Music className="w-5 h-5 text-muted-foreground" />
              <span className="text-sm flex-1">Audio Track {index + 1}</span>
              <audio controls src={audio.getDirectURL()} className="h-8" />
            </div>
          ))}
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg,audio/aac,audio/flac"
        onChange={handleFileSelect}
        className="hidden"
      />
      <Button
        variant="outline"
        className="w-full"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploadAudio.isPending}
      >
        {uploadAudio.isPending ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Upload className="w-4 h-4 mr-2" />
            Add Audio File
          </>
        )}
      </Button>
    </div>
  );
}
